import sharp from 'sharp'
import { prisma } from '../lib/prisma.js'
import { refund } from '../lib/aiQuota.js'
import { pixelateImage, SPRITE_WIDTH, SPRITE_HEIGHT } from '../utils/pixelate.js'

// A collection is small data (a sprite is a few kilobytes), but it is stored
// in a free-tier database, so one account cannot grow without limit.
const MAX_CARS_PER_USER = Number(process.env.MAX_CARS_PER_USER || 200)
// The image model is billed by input size and gains nothing past this.
const MAX_AI_INPUT_PX = 1024

const toDataUri = (png) => `data:image/png;base64,${png.toString('base64')}`

function readCarFields(req, res) {
  const name = String(req.body?.name ?? '').trim().slice(0, 60)
  const series = String(req.body?.series ?? '').trim().slice(0, 60)

  if (!name) {
    res.status(400).json({ success: false, error: 'name is required' })
    return null
  }
  if (!req.file) {
    res.status(400).json({ success: false, error: 'An image file is required' })
    return null
  }
  return { name, series: series || null }
}

async function hasRoom(req, res) {
  const count = await prisma.car.count({ where: { userId: req.user.id } })
  if (count < MAX_CARS_PER_USER) return true
  res.status(409).json({
    success: false,
    error: `Your rack is full (${MAX_CARS_PER_USER} cars). Remove one to add another.`,
    code: 'COLLECTION_FULL',
  })
  return false
}

export async function listCars(req, res) {
  const cars = await prisma.car.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'asc' },
  })
  res.json({ success: true, data: cars })
}

/**
 * AI route: the photo is redrawn as a sprite by the image model. The photo
 * itself is never stored; only the finished sprite is.
 */
export async function uploadCar(req, res) {
  // requirePixelation has already taken one redraw from the allowance. Any
  // exit that does not reach the image model hands it back.
  const fields = readCarFields(req, res)
  if (!fields || !(await hasRoom(req, res))) {
    refund(req.user.id)
    return
  }

  let pixelImageUrl = null
  let pixelationError = null

  try {
    const photo = await sharp(req.file.buffer)
      .rotate()
      .resize(MAX_AI_INPUT_PX, MAX_AI_INPUT_PX, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: 88 })
      .toBuffer()

    const { sprite, source, degradedReason } = await pixelateImage(
      photo,
      'image/jpeg',
    )
    // Stored as a data URI in Postgres, so sprites survive the host's
    // container restarts and redeploys.
    pixelImageUrl = toDataUri(sprite)

    // The model redraws the car; the local fallback only cuts the background
    // out, so say when the lower-quality route was used rather than failing
    // silently. Nothing was billed in that case.
    if (source === 'local') {
      pixelationError = degradedReason
      refund(req.user.id)
    }
  } catch (err) {
    // Deliberately non-fatal: losing the user's upload because the AI step
    // failed would be worse than saving the car with a placeholder sprite,
    // which the client already renders. Surfaced so the client can say so.
    pixelationError = err.message
    refund(req.user.id)
    console.error('Pixelation failed:', err.message)
  }

  const car = await prisma.car.create({
    data: { userId: req.user.id, ...fields, pixelImageUrl },
  })

  res.status(201).json({ success: true, data: { ...car, pixelationError } })
}

/**
 * Free route: the browser already made the sprite, so this only has to check
 * it and store it. The upload is untrusted, so it is decoded and re-encoded
 * here: whatever was sent, what is stored is a small PNG and nothing else.
 */
export async function uploadSprite(req, res) {
  const fields = readCarFields(req, res)
  if (!fields || !(await hasRoom(req, res))) return

  let sprite
  try {
    const image = sharp(req.file.buffer, { limitInputPixels: 1_000_000 })
    const { format, width, height } = await image.metadata()
    if (format !== 'png' || width > SPRITE_WIDTH || height > SPRITE_HEIGHT) {
      throw new Error('not a sprite')
    }
    sprite = await image.png({ palette: true, compressionLevel: 9 }).toBuffer()
  } catch {
    return res.status(400).json({
      success: false,
      error: `The sprite must be a PNG no larger than ${SPRITE_WIDTH}x${SPRITE_HEIGHT}.`,
    })
  }

  const car = await prisma.car.create({
    data: { userId: req.user.id, ...fields, pixelImageUrl: toDataUri(sprite) },
  })

  res.status(201).json({ success: true, data: car })
}

export async function updateCar(req, res) {
  const { name, series } = req.body ?? {}

  const data = {}
  if (name !== undefined) {
    const trimmed = String(name).trim()
    if (!trimmed) {
      return res
        .status(400)
        .json({ success: false, error: 'name cannot be empty' })
    }
    data.name = trimmed
  }
  if (series !== undefined) {
    const trimmed = String(series).trim()
    data.series = trimmed || null
  }

  if (Object.keys(data).length === 0) {
    return res
      .status(400)
      .json({ success: false, error: 'Nothing to update' })
  }

  // Scoped by userId so one user cannot edit another user's car.
  const { count } = await prisma.car.updateMany({
    where: { id: req.params.id, userId: req.user.id },
    data,
  })
  if (count === 0) {
    return res.status(404).json({ success: false, error: 'Car not found' })
  }

  const car = await prisma.car.findUnique({ where: { id: req.params.id } })
  res.json({ success: true, data: car })
}

export async function deleteCar(req, res) {
  const { count } = await prisma.car.deleteMany({
    where: { id: req.params.id, userId: req.user.id },
  })
  if (count === 0) {
    return res.status(404).json({ success: false, error: 'Car not found' })
  }
  res.json({ success: true, data: { id: req.params.id } })
}
