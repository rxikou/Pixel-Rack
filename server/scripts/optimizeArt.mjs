/**
 * Builds the web-sized artwork the client ships from the full-size sources in
 * /assets. Run it again whenever a source image changes:
 *
 *   node scripts/optimizeArt.mjs
 *
 * Every image is written at the widths it is actually displayed at, so a
 * phone never downloads the desktop hero and the navbar never downloads a
 * 2000px logo to draw it 200px wide.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const SOURCES = path.resolve(here, '../../assets')
const OUT = path.resolve(here, '../../client/src/assets/art')

// name, source file, output widths, webp quality, trim transparent margin
const JOBS = [
  { name: 'logo', src: 'pixelrack_logo1.png', widths: [640, 320], quality: 88, trim: true },
  { name: 'emblem', src: 'starting_page_art_source.png', widths: [840, 480], quality: 78, trim: true },
  { name: 'hero', src: 'landing_page_art_source.png', widths: [1672, 900], quality: 76 },
  { name: 'garage', src: 'virtualgarage_background_source.jfif', widths: [1408, 640], quality: 76 },
  { name: 'konbini', src: 'konbini_background_source_v2.png', widths: [1600, 640], quality: 76 },
]

async function run() {
  await fs.mkdir(OUT, { recursive: true })
  let total = 0

  for (const job of JOBS) {
    let input = await fs.readFile(path.join(SOURCES, job.src))
    if (job.trim) input = await sharp(input).trim({ threshold: 8 }).toBuffer()

    for (const width of job.widths) {
      const file = path.join(OUT, `${job.name}-${width}.webp`)
      const info = await sharp(input)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: job.quality, effort: 6 })
        .toFile(file)
      total += info.size
      console.log(
        `${path.basename(file).padEnd(22)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} kB`,
      )
    }
  }

  console.log(`total ${(total / 1024).toFixed(1)} kB`)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
