import { createQuoteSchema } from '#shared/schemas'
import { buildQuoteMessage, buildWhatsAppUrl } from '#shared/domain/quote'
import { getRepository } from '../../repositories/store'
import { enforceRateLimit } from '../../utils/rate-limit'

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, 'quotes', 20, 60_000)

  const body = await readBody(event)
  const parsed = createQuoteSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Revisa los datos de tu solicitud',
      data: parsed.error.flatten()
    })
  }

  const repo = getRepository()
  const { quote, deduplicated } = await repo.createQuote({
    idempotencyKey: parsed.data.idempotencyKey,
    contact: parsed.data.contact,
    items: parsed.data.items
  })

  const settings = await repo.getSettings()
  const message = buildQuoteMessage(quote.items, quote.contactSnapshot, quote.publicCode)
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappPhone, message)

  return {
    publicCode: quote.publicCode,
    status: quote.status,
    deduplicated,
    message,
    whatsappUrl
  }
})
