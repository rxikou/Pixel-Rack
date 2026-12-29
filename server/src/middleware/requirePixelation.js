import { consume, dailyLimit, isAiEnabled } from '../lib/aiQuota.js'

/**
 * Gates the AI redraw endpoint.
 *
 * The redraw is billed per call, so leaving it open to the public internet
 * would spend real money on anyone who finds the URL. It is therefore off
 * unless PIXELATION_ENABLED is exactly "true": a deployment that forgets to
 * set the variable stays closed rather than open. When it is on, each user
 * gets a daily allowance, so one account cannot run up the bill either.
 *
 * This runs before multer on purpose, so a refused request never has its
 * file accepted in the first place. It expects requireAuth to have run.
 */
export const PIXELATION_DISABLED_MESSAGE =
  'AI redraw is switched off on this deployment. The instant pixelator still works.'

export function requirePixelation(req, res, next) {
  if (!isAiEnabled()) {
    return res.status(503).json({
      success: false,
      error: PIXELATION_DISABLED_MESSAGE,
      code: 'FEATURE_DISABLED',
    })
  }

  if (!consume(req.user.id)) {
    return res.status(429).json({
      success: false,
      error: `You have used all ${dailyLimit()} AI redraws for today. The instant pixelator has no limit.`,
      code: 'AI_QUOTA_EXCEEDED',
    })
  }

  next()
}
