// Converts photo pixels into local floor-plan metres using anchor pairs (piecewise linear per axis),
// and map coordinates (from data.ts) into local metres of a frame.
//
// Usage as a module:
//   import { axis, localFromMap } from "./tools/schulplan/to-meters.mjs"
//   const X = axis([[78, 0], [1885, 42.08]])   // photo x -> local x
//   const Y = axis([[975, 0], [557, 10.33]])   // photo y -> local y (photo y grows downwards)
//   X(760) // -> metres
//
// Usage on the command line (map point -> local metres in the campus frame):
//   node tools/schulplan/to-meters.mjs 93.04 24.48

export function axis(anchors) {
  const a = [...anchors].sort((p, q) => p[0] - q[0])
  return (v) => {
    let i = 0
    while (i < a.length - 2 && v > a[i + 1][0]) i++
    const [x0, m0] = a[i]
    const [x1, m1] = a[i + 1]
    return Math.round((m0 + ((v - x0) * (m1 - m0)) / (x1 - x0)) * 100) / 100
  }
}

export const CAMPUS_FRAME = { origin: [69.911, 43.415], angle: -39.305886 }

export function localFromMap([mx, my], frame = CAMPUS_FRAME) {
  const a = (frame.angle * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const dx = mx - frame.origin[0]
  const dy = my - frame.origin[1]
  // inverse of toMap() in lib/school-map/plan/engine.ts
  return [Math.round((dx * c + dy * s) * 100) / 100, Math.round((dx * s - dy * c) * 100) / 100]
}

if (process.argv[1] && process.argv[1].endsWith("to-meters.mjs") && process.argv.length >= 4) {
  console.log(localFromMap([+process.argv[2], +process.argv[3]]))
}
