import type { Frame } from "./types"

// Shared frame of Haus 1, Foyer and Haus 2: origin at the southern corner of Haus 1,
// x along the long side of Haus 1 (north-east), y across it (north-west).
export const CAMPUS_FRAME: Frame = {
  origin: [69.911, 43.415],
  angle: -39.305886,
}

// Haus 3: x from the connector towards the far end of the building, y across it.
export const HAUS3_FRAME: Frame = {
  origin: [74.15794, 11.072393],
  angle: 140.6955,
}

// Feldschule (Haus 4): x along the long side, y across it (negative towards the entrance side).
export const FELDSCHULE_FRAME: Frame = {
  origin: [83.276292, 88.767509],
  angle: -129.3055,
}

// Neubau-Sporthalle: origin at the corner of the entrance side next to the lower changing rooms,
// x across the building (entrance side → far wall, "right" on the escape plan), y along it ("up").
export const SPORTHALLE_FRAME: Frame = {
  origin: [20.758603, 14.902796],
  angle: 140.6945,
}
