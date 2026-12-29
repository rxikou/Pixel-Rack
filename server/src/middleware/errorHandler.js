import multer from 'multer'

export function errorHandler(err, req, res, _next) {
  // An upload that breaks multer's limits is the caller's mistake, not a
  // server fault, so it gets a 4xx and a message worth showing.
  if (err instanceof multer.MulterError) {
    const tooLarge = err.code === 'LIMIT_FILE_SIZE'
    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      error: tooLarge ? 'That file is too large.' : 'That upload could not be read.',
    })
  }

  console.error(err)
  const status = err.status || 500
  res.status(status).json({
    success: false,
    error: err.message || 'Internal server error',
  })
}
