// In-browser pixelator. Turns a cropped photo into a small, hard-edged sprite
// entirely on the visitor's device: no upload, no API bill, done in a few
// milliseconds. It is the free route (and the whole of demo mode); the AI
// redraw on the server is the premium one.
//
// It cannot redraw a car the way a generative model can. What it can do is
// make a clean pixel version of the photo: shrink it onto the sprite grid,
// knock out a plain background, cap the palette and ink an outline.

export const SPRITE_WIDTH = 96
export const SPRITE_HEIGHT = 72
const MAX_COLOURS = 16

// Longest side sent to the AI route. The model never needs more than this,
// and a phone photo cropped at full resolution is several megabytes.
const UPLOAD_MAX_SIDE = 1024

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image'))
    }
    img.src = url
  })
}

function cropRect(img, crop) {
  const c = crop ?? { x: 0, y: 0, w: 1, h: 1 }
  return {
    sx: Math.round(c.x * img.naturalWidth),
    sy: Math.round(c.y * img.naturalHeight),
    sw: Math.max(1, Math.round(c.w * img.naturalWidth)),
    sh: Math.max(1, Math.round(c.h * img.naturalHeight)),
  }
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))),
      type,
      quality,
    )
  })
}

// Draws the crop at the target size. Shrinking a 3000px photo to 96px in one
// step makes canvas skip most source pixels, so halve repeatedly first: each
// pass averages neighbours, which is what removes camera noise.
function drawScaled(img, rect, width, height) {
  let source = img
  let { sx, sy, sw, sh } = rect

  while (sw / 2 >= width && sh / 2 >= height) {
    const half = makeCanvas(Math.ceil(sw / 2), Math.ceil(sh / 2))
    const ctx = half.getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, half.width, half.height)
    source = half
    sx = 0
    sy = 0
    sw = half.width
    sh = half.height
  }

  const out = makeCanvas(width, height)
  const ctx = out.getContext('2d', { willReadFrequently: true })
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, width, height)
  return out
}

// A little extra punch before quantising, so muted indoor photos still come
// out with arcade-bright paint.
function boost(data) {
  const CONTRAST = 1.12
  const SATURATION = 1.25
  for (let i = 0; i < data.length; i += 4) {
    let r = (data[i] - 128) * CONTRAST + 128
    let g = (data[i + 1] - 128) * CONTRAST + 128
    let b = (data[i + 2] - 128) * CONTRAST + 128
    const grey = 0.299 * r + 0.587 * g + 0.114 * b
    r = grey + (r - grey) * SATURATION
    g = grey + (g - grey) * SATURATION
    b = grey + (b - grey) * SATURATION
    data[i] = Math.max(0, Math.min(255, r))
    data[i + 1] = Math.max(0, Math.min(255, g))
    data[i + 2] = Math.max(0, Math.min(255, b))
  }
}

// Knocks out the background by flood filling inwards from the border, the
// same idea the server uses on the AI output. Only runs when the border is
// one fairly even colour (a desk, a sheet of paper, a wall): on a busy
// background a flood fill would eat into the car, so the photo is left whole.
function removePlainBackground(data, width, height) {
  const border = []
  for (let x = 0; x < width; x += 1) border.push(x, (height - 1) * width + x)
  for (let y = 0; y < height; y += 1) border.push(y * width, y * width + width - 1)

  let r = 0
  let g = 0
  let b = 0
  for (const p of border) {
    r += data[p * 4]
    g += data[p * 4 + 1]
    b += data[p * 4 + 2]
  }
  r /= border.length
  g /= border.length
  b /= border.length

  const distance = (p) =>
    Math.abs(data[p * 4] - r) + Math.abs(data[p * 4 + 1] - g) + Math.abs(data[p * 4 + 2] - b)

  const TOLERANCE = 96
  const matching = border.filter((p) => distance(p) <= TOLERANCE).length
  if (matching / border.length < 0.82) return false

  const seen = new Uint8Array(width * height)
  const stack = border.slice()
  let removed = 0
  while (stack.length) {
    const p = stack.pop()
    if (seen[p]) continue
    seen[p] = 1
    if (distance(p) > TOLERANCE) continue
    data[p * 4 + 3] = 0
    removed += 1
    const x = p % width
    if (x > 0) stack.push(p - 1)
    if (x < width - 1) stack.push(p + 1)
    if (p >= width) stack.push(p - width)
    if (p < width * (height - 1)) stack.push(p + width)
  }

  // If nearly everything went, the "background" was the car too. Undo.
  if (removed > width * height * 0.94) {
    for (let i = 3; i < data.length; i += 4) data[i] = 255
    return false
  }
  return true
}

// Popularity quantiser: bucket colours at 4 bits a channel, then take the
// most common buckets while refusing ones too close to a colour already
// chosen. That last rule is what keeps a small highlight or tail light from
// being crowded out by sixteen shades of the paint.
function quantise(data) {
  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4)
    let bucket = buckets.get(key)
    if (!bucket) {
      bucket = { count: 0, r: 0, g: 0, b: 0 }
      buckets.set(key, bucket)
    }
    bucket.count += 1
    bucket.r += data[i]
    bucket.g += data[i + 1]
    bucket.b += data[i + 2]
  }

  const ranked = [...buckets.values()]
    .map((bk) => ({ count: bk.count, r: bk.r / bk.count, g: bk.g / bk.count, b: bk.b / bk.count }))
    .sort((a, b) => b.count - a.count)

  const palette = []
  for (const minGap of [60, 30, 0]) {
    for (const colour of ranked) {
      if (palette.length >= MAX_COLOURS) break
      if (palette.includes(colour)) continue
      const tooClose = palette.some(
        (p) =>
          Math.abs(p.r - colour.r) + Math.abs(p.g - colour.g) + Math.abs(p.b - colour.b) < minGap,
      )
      if (!tooClose) palette.push(colour)
    }
  }
  if (palette.length === 0) return

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    let best = palette[0]
    let bestDistance = Infinity
    for (const p of palette) {
      const d =
        (p.r - data[i]) ** 2 + (p.g - data[i + 1]) ** 2 + (p.b - data[i + 2]) ** 2
      if (d < bestDistance) {
        bestDistance = d
        best = p
      }
    }
    data[i] = best.r
    data[i + 1] = best.g
    data[i + 2] = best.b
    data[i + 3] = 255
  }
}

// Inks a one pixel outline around the cut-out, the single biggest step from
// "small photo" towards "sprite".
function outline(data, width, height) {
  const edge = []
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = y * width + x
      if (data[p * 4 + 3] !== 0) continue
      const touches =
        (x > 0 && data[(p - 1) * 4 + 3] !== 0) ||
        (x < width - 1 && data[(p + 1) * 4 + 3] !== 0) ||
        (y > 0 && data[(p - width) * 4 + 3] !== 0) ||
        (y < height - 1 && data[(p + width) * 4 + 3] !== 0)
      if (touches) edge.push(p)
    }
  }
  for (const p of edge) {
    data[p * 4] = 5
    data[p * 4 + 1] = 7
    data[p * 4 + 2] = 13
    data[p * 4 + 3] = 255
  }
}

/**
 * Pixelates the cropped region of a photo into a sprite.
 * Returns the PNG as both a Blob (to send to the API) and a data URL (to show
 * straight away, and to keep in demo mode).
 */
export async function pixelateToSprite(file, crop) {
  const img = await loadImage(file)
  const rect = cropRect(img, crop)

  // Leave a one pixel margin so the outline has somewhere to go.
  const scale = Math.min((SPRITE_WIDTH - 2) / rect.sw, (SPRITE_HEIGHT - 2) / rect.sh)
  const width = Math.max(4, Math.round(rect.sw * scale))
  const height = Math.max(4, Math.round(rect.sh * scale))

  const scaled = drawScaled(img, rect, width, height)
  const canvas = makeCanvas(width + 2, height + 2)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(scaled, 1, 1)

  const image = ctx.getImageData(1, 1, width, height)
  boost(image.data)
  const cutOut = removePlainBackground(image.data, width, height)
  quantise(image.data)
  ctx.putImageData(image, 1, 1)

  if (cutOut) {
    const full = ctx.getImageData(0, 0, canvas.width, canvas.height)
    outline(full.data, canvas.width, canvas.height)
    ctx.putImageData(full, 0, 0)
  }

  return {
    blob: await toBlob(canvas, 'image/png'),
    dataUrl: canvas.toDataURL('image/png'),
    cutOut,
  }
}

/**
 * Prepares a photo for the AI route: just the cropped region, no larger than
 * the model can use, as a JPEG. A 4 MB phone photo becomes roughly 150 kB,
 * which is a faster upload and fewer input tokens to pay for.
 */
export async function prepareUpload(file, crop) {
  const img = await loadImage(file)
  const rect = cropRect(img, crop)
  const scale = Math.min(1, UPLOAD_MAX_SIDE / Math.max(rect.sw, rect.sh))
  const canvas = drawScaled(
    img,
    rect,
    Math.max(1, Math.round(rect.sw * scale)),
    Math.max(1, Math.round(rect.sh * scale)),
  )
  const blob = await toBlob(canvas, 'image/jpeg', 0.88)
  return new File([blob], 'car.jpg', { type: 'image/jpeg' })
}
