// Rings of an SVG path in map units: absolute and relative M/L/H/V/Z; of A/C/Q only the end points (the outlines in
// data.ts are straight-sided, a few were exported with zero-length curves).

type Vec = [number, number]

export function parsePath(d: string): Vec[][] {
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
  const subs: Vec[][] = []
  let cur: Vec[] = []
  let x = 0
  let y = 0
  let sx = 0
  let sy = 0
  let cmd = ""
  let i = 0
  const num = () => +toks[i++]
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++]
    const rel = cmd === cmd.toLowerCase()
    const c = cmd.toUpperCase()
    if (c === "Z") {
      if (cur.length) subs.push(cur)
      cur = []
      x = sx
      y = sy
      continue
    }
    const skip = c === "A" ? 5 : c === "C" ? 4 : c === "Q" ? 2 : 0
    i += skip
    if (c === "H") x = rel ? x + num() : num()
    else if (c === "V") y = rel ? y + num() : num()
    else if ("MLACQ".includes(c)) {
      const a = num()
      const b = num()
      x = rel ? x + a : a
      y = rel ? y + b : b
    } else throw new Error(`Pfadbefehl ${cmd} wird nicht unterstützt`)
    if (c === "M") {
      if (cur.length) subs.push(cur)
      cur = []
      sx = x
      sy = y
      cmd = rel ? "l" : "L"
    }
    cur.push([x, y])
  }
  if (cur.length) subs.push(cur)
  return subs
}
