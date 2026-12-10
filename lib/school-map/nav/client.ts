// The page's side of route planning: asks the web worker (worker.ts) and, where there is none (old browser, worker
// failed to start), plans on the main thread instead.

import type { Floor } from "../types"
import type { RouteOptions, RouteResult } from "./route"
import type { WorkerAnswer, WorkerRequest } from "./worker"

type Job = { request: WorkerRequest; resolve: (r: RouteResult | undefined) => void; reject: (e: Error) => void }

let worker: Worker | null | undefined
let nextId = 1
const jobs = new Map<number, Job>()

// on the main thread (fallback); the import is the same code the worker runs
async function runHere(request: WorkerRequest): Promise<RouteResult | undefined> {
  const nav = await import("./outside")
  if (request.warm) return undefined
  return nav.planRoute(request.from, request.to, request.opts, request.level)
}

function giveUp() {
  worker?.terminate()
  worker = null
  const waiting = [...jobs.values()]
  jobs.clear()
  for (const job of waiting) runHere(job.request).then(job.resolve, job.reject)
}

function getWorker(): Worker | null {
  if (worker !== undefined) return worker
  try {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module", name: "schulplan-route" })
  } catch {
    worker = null
    return null
  }
  worker.onmessage = ({ data }: MessageEvent<WorkerAnswer>) => {
    const job = jobs.get(data.id)
    if (!job) return
    jobs.delete(data.id)
    if (data.error !== undefined) job.reject(new Error(data.error))
    else job.resolve(data.result)
  }
  // the worker script could not be loaded or crashed: everything (also what is waiting) runs here from now on
  worker.onerror = (e) => {
    e.preventDefault()
    giveUp()
  }
  return worker
}

function send(request: WorkerRequest): Promise<RouteResult | undefined> {
  const w = getWorker()
  if (!w) return runHere(request)
  return new Promise((resolve, reject) => {
    jobs.set(request.id, { request, resolve, reject })
    w.postMessage(request)
  })
}

/** Plans a route between two route ends (room or building id, `ort:…`, `standort:…`), off the main thread. */
export async function planRouteAsync(from: string, to: string, opts: RouteOptions, level: Floor): Promise<RouteResult> {
  const result = await send({ id: nextId++, from, to, opts, level })
  return result ?? { ok: false, error: "Die Route konnte nicht berechnet werden." }
}

/** Prepares graph and walking network in the background (when the route planner opens), so the first route is quick. */
export function warmRoutes() {
  if (typeof window === "undefined") return
  send({ id: nextId++, warm: true }).catch(() => {})
}
