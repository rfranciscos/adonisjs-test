import router from '@adonisjs/core/services/router'
import rawBodyMiddleware from '#middleware/raw_body_middleware'

const WebhooksController = () => import('#controllers/webhooks_controller')

router
  .group(() => {
    router.post('/webhooks/killb', [WebhooksController, 'handleKillb'])
  })
  .use(rawBodyMiddleware)
