// All floor plans as drawn: geometry only. With names and uses: FLOOR_PLANS in ../index.ts.
import type { FloorPlanShape } from "../types"
import { essenraumEg } from "./essenraum"
import { feldschuleEg } from "./feldschule-eg"
import { haus1Eg } from "./haus1-eg"
import { haus1Og } from "./haus1-og"
import { haus1Ug } from "./haus1-ug"
import { haus2Eg } from "./haus2-eg"
import { haus2Og } from "./haus2-og"
import { haus2Ug } from "./haus2-ug"
import { haus3Plan } from "./haus3"
import { haus5Eg } from "./haus5-eg"
import { haus5Og } from "./haus5-og"
import { sporthalleEg } from "./sporthalle"
import { verbinderUg } from "./verbinder-ug"

export const PLAN_SHAPES: FloorPlanShape[] = [
  haus1Og,
  haus1Eg,
  haus2Eg,
  haus2Og,
  feldschuleEg,
  haus3Plan,
  haus5Eg,
  sporthalleEg,
  haus2Ug,
  haus1Ug,
  verbinderUg,
  haus5Og,
  essenraumEg,
]
