// Crops a region of a floor-plan photo, enlarges it and overlays a labelled pixel grid,
// so wall and door positions can be read off in original photo pixels.
// Usage: node tools/schulplan/grid-crop.mjs <photo> <out.png> <x> <y> <w> <h> [zoom=2] [grid=20]
import sharp from "sharp"

const [photo, out, x, y, w, h, z = "2", step = "20"] = process.argv.slice(2)
if (!h) {
  console.error("Usage: node tools/schulplan/grid-crop.mjs <photo> <out.png> <x> <y> <w> <h> [zoom] [grid]")
  process.exit(1)
}
const X = +x, Y = +y, W = +w, H = +h, Z = +z, S = +step

const img = await sharp(photo)
  .rotate()
  .extract({ left: X, top: Y, width: W, height: H })
  .resize(Math.round(W * Z), Math.round(H * Z))
  .png()
  .toBuffer()
let g = ""
for (let gx = Math.ceil(X / S) * S; gx < X + W; gx += S) {
  const major = gx % (S * 5) === 0
  g += `<line x1="${(gx - X) * Z}" y1="0" x2="${(gx - X) * Z}" y2="${H * Z}" stroke="${major ? "blue" : "cyan"}" stroke-opacity="${major ? 0.6 : 0.3}"/>`
  if (major) g += `<text x="${(gx - X) * Z + 2}" y="12" font-size="12" fill="blue">${gx}</text>`
}
for (let gy = Math.ceil(Y / S) * S; gy < Y + H; gy += S) {
  const major = gy % (S * 5) === 0
  g += `<line x1="0" y1="${(gy - Y) * Z}" x2="${W * Z}" y2="${(gy - Y) * Z}" stroke="${major ? "blue" : "cyan"}" stroke-opacity="${major ? 0.6 : 0.3}"/>`
  if (major) g += `<text x="2" y="${(gy - Y) * Z - 2}" font-size="12" fill="blue">${gy}</text>`
}
const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * Z}" height="${H * Z}">${g}</svg>`)
await sharp(img).composite([{ input: overlay }]).png().toFile(out)
console.log("wrote", out)
