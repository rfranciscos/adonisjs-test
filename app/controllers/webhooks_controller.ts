import type { HttpContext } from '@adonisjs/core/http'
import { WebhookProcessor } from '#services/webhook_processor'
import logger from '@adonisjs/core/services/logger'
import env from '#start/env'
import crypto from 'node:crypto'

export default class WebhooksController {
  private processor = new WebhookProcessor()

  async handleKillb({request, response}: HttpContext) {
    try {
      // 1. Get signature from header
      const signature = request.header('x-signature-sha256')

      if (!signature) {
        logger.error('Missing webhook signature')
        return response.status(401).json({error: 'Missing signature'})
      }

      // 2. Get raw body for signature verification
      const rawBody = request['rawBody'];
      const body = request.body();

      console.log('body request -----------', rawBody, typeof rawBody);

      if (!rawBody) {
        logger.error('Raw body not available')
        return response.status(400).json({error: 'Invalid request'})
      }


      // 3. Verify signature
      const webhookSecret = env.get('WEBHOOK_SECRET')
      console.log('webhookSecret', webhookSecret)
      const expectedSignature = crypto
        .createHash('sha256').update(`${rawBody}_${webhookSecret}`)
        .digest('hex')

      if (signature !== expectedSignature) {
        logger.error('Invalid webhook signature')
        return response.status(401).json({error: 'Invalid signature'})
      }

      // 4. Acknowledge immediately
      return response.status(200).json({success: true})

      // 5. Process asynchronously (fire and forget)
      const event = JSON.parse(rawBody)
      this.processor.process(event).catch((error) => {
        logger.error({error}, 'Async webhook processing failed')
      })

    } catch (error) {
      logger.error({error}, 'Webhook error')
      return response.status(500).json({error: 'Processing failed'})
    }
  }
}
