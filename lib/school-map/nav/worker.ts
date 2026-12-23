// Route planning in a web worker: building the graph and searching the route (a few hundred milliseconds on a phone)
// no longer stops the map from moving. Messages: { id, warm: true } prepares graph and walking network,
// { id, from, to, opts, level } plans a route; the answer is { id, result } or { id, error }.

import { navGraph } from "./graph"
import { planRoute } from "./outside"
import type { RouteOptions, RouteResult } from "./route"
import { loadStreetNet } from "./streets"
import type { Floor } from "../types"

export type WorkerRequest =
  | { id: number; warm: true }
  | { id: number; warm?: false; from: string; to: string; opts: RouteOptions; level: Floor }
export type WorkerAnswer = { id: number; result?: RouteResult; error?: string }

const scope = self as unknown as { onmessage: ((e: MessageEvent<WorkerRequest>) => void) | null; postMessage: (a: WorkerAnswer) => void }

scope.onmessage = async ({ data }) => {
  try {
    if (data.warm) {
      navGraph()
      await loadStreetNet().catch(() => {})
      scope.postMessage({ id: data.id })
      return
    }
    scope.postMessage({ id: data.id, result: await planRoute(data.from, data.to, data.opts, data.level) })
  } catch (error) {
    scope.postMessage({ id: data.id, error: error instanceof Error ? error.message : String(error) })
  }
}
