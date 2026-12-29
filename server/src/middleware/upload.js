import multer from 'multer'

const MAX_UPLOAD_SIZE_MB = Number(process.env.MAX_UPLOAD_SIZE_MB || 5)

// Files are held in memory, never written to disk: a photo is only needed for
// the moment it takes to turn it into a sprite, and the host's disk is wiped
// on every deploy anyway.
const storage = multer.memoryStorage()

/** A photo for the AI redraw. */
export const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024, files: 1 },
})

/** A finished sprite from the in-browser pixelator: tiny by construction. */
export const spriteUpload = multer({
  storage,
  limits: { fileSize: 512 * 1024, files: 1 },
})
