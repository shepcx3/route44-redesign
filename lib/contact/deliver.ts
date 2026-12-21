/**
 * Delivers a validated inquiry to the Route44 inbox via Resend.
 *
 * Modes, checked in order:
 * 1. CONTACT_DELIVERY_MODE=mock (never on Vercel production) → nothing is sent.
 * 2. RESEND_API_KEY + CONTACT_FROM_EMAIL                     → sent with Resend.
 * 3. Anything else                                          → `not-configured`.
 */
import 'server-only'

import { Resend } from 'resend'

import { describeError, getContactRecipients, isMockDeliveryEnabled } from './config'
import { buildInquiryEmail } from './email'
import type { Inquiry } from './schema'

export type DeliveryResult =
  | { status: 'sent'; id: string }
  | { status: 'mocked' }
  | { status: 'not-configured' }
  | { status: 'failed'; error: string }

export interface DeliveryContext {
  /** Defaults to now. */
  submittedAt?: Date
  /** Page the inquiry came from (Referer header); shown in the email if it is an http(s) URL. */
  pageUrl?: string | null
}

const SEND_TIMEOUT_MS = 10_000

let cachedClient: { apiKey: string; client: Resend } | null = null

/** Lazily constructs (and reuses) the Resend client. */
function getResendClient(apiKey: string): Resend {
  if (cachedClient?.apiKey !== apiKey) cachedClient = { apiKey, client: new Resend(apiKey) }
  return cachedClient.client
}

export async function deliverInquiry(inquiry: Inquiry, context: DeliveryContext = {}): Promise<DeliveryResult> {
  const submittedAt = context.submittedAt ?? new Date()

  if (isMockDeliveryEnabled()) {
    // Render the email anyway so tests exercise the template, but log no personal data.
    const email = buildInquiryEmail(inquiry, { submittedAt, pageUrl: context.pageUrl })
    console.info('[contact] CONTACT_DELIVERY_MODE=mock: inquiry validated but NOT sent.', {
      services: inquiry.services,
      budget: inquiry.budget,
      hasPhone: Boolean(inquiry.phone),
      hasTimeline: Boolean(inquiry.timeline),
      hasReference: Boolean(inquiry.reference),
      messageLength: inquiry.message.length,
      htmlBytes: email.html.length,
      textBytes: email.text.length,
    })
    return { status: 'mocked' }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set; inquiries cannot be delivered.')
    return { status: 'not-configured' }
  }
  const from = process.env.CONTACT_FROM_EMAIL?.trim()
  if (!from) {
    console.error('[contact] CONTACT_FROM_EMAIL must be set alongside RESEND_API_KEY; inquiries cannot be delivered.')
    return { status: 'not-configured' }
  }

  const email = buildInquiryEmail(inquiry, { submittedAt, pageUrl: context.pageUrl })

  try {
    const { data, error } = await getResendClient(apiKey).emails.send(
      {
        from,
        to: getContactRecipients(),
        replyTo: inquiry.email,
        subject: email.subject,
        html: email.html,
        text: email.text,
        tags: [{ name: 'source', value: 'website-inquiry' }],
      },
      { signal: AbortSignal.timeout(SEND_TIMEOUT_MS) },
    )
    if (error || !data) {
      const description = error ? `${error.name}: ${error.message}` : 'Resend returned no email id'
      console.error(`[contact] Resend rejected the inquiry email (${description}).`)
      return { status: 'failed', error: description }
    }
    return { status: 'sent', id: data.id }
  } catch (error) {
    const description = describeError(error)
    console.error(`[contact] Sending the inquiry email failed (${description}).`)
    return { status: 'failed', error: description }
  }
}
