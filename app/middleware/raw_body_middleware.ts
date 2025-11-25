import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Middleware to capture raw request body for webhook signature verification
 * Note: Since bodyparser runs globally before this middleware, we reconstruct
 * the raw body from the parsed data
 */
export default async function rawBodyMiddleware(ctx: HttpContext, next: NextFn) {
  // Bodyparser has already parsed the body, so reconstruct raw body from parsed data
  const parsedBody = ctx.request.body()
  if (parsedBody && Object.keys(parsedBody).length > 0) {
    ctx.request['rawBody'] = JSON.stringify(parsedBody)
  } else {
    // If no body was parsed, set empty string
    ctx.request['rawBody'] = ''
  }

  return next()
}
