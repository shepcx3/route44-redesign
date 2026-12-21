/**
 * Notification email for a new project inquiry: subject, HTML and plain text.
 * All visitor-supplied content is HTML-escaped; the layout uses inline-styled
 * tables so it renders consistently in Gmail, Outlook and Apple Mail.
 */
import {
  budgetLabel,
  normalizeSingleLine,
  parseIsoDate,
  serviceLabel,
  type Inquiry,
} from './schema'

export interface InquiryEmailMeta {
  submittedAt: Date
  /** Page the inquiry was sent from (e.g. the Referer header). Only http(s) URLs are shown. */
  pageUrl?: string | null
}

export interface InquiryEmail {
  subject: string
  html: string
  text: string
}

const FONT_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const NOT_PROVIDED = 'Not provided'

const torontoFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Toronto',
  dateStyle: 'full',
  timeStyle: 'long',
})

const calendarDayFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', dateStyle: 'long' })

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1).trimEnd()}…` : value
}

/** Accepts only absolute http(s) URLs (the Referer header is client-controlled). */
function safePageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    return truncate(url.toString(), 500)
  } catch {
    return null
  }
}

function formatTimeline(value: string | undefined): string {
  if (!value) return 'Not specified'
  const day = parseIsoDate(value)
  return day === null ? value : `${calendarDayFormatter.format(new Date(day))} (${value})`
}

function servicesSummary(labels: string[]): string {
  if (labels.length <= 2) return labels.join(', ')
  return `${labels.slice(0, 2).join(', ')} +${labels.length - 2} more`
}

interface Row {
  label: string
  /** Plain-text value (escaped for HTML automatically). */
  value: string
  /** Optional pre-built, already-escaped HTML for the value cell. */
  html?: string
}

function htmlRow({ label, value, html }: Row): string {
  return `
              <tr>
                <th scope="row" align="left" valign="top" style="padding:12px 16px 12px 0;width:136px;border-bottom:1px solid #e7e7e2;font-family:${FONT_STACK};font-size:12px;line-height:20px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#6b6b66;">${escapeHtml(label)}</th>
                <td valign="top" style="padding:12px 0;border-bottom:1px solid #e7e7e2;font-family:${FONT_STACK};font-size:15px;line-height:22px;color:#111111;word-break:break-word;overflow-wrap:anywhere;">${html ?? escapeHtml(value)}</td>
              </tr>`
}

/** Builds the internal notification email for one inquiry. */
export function buildInquiryEmail(inquiry: Inquiry, meta: InquiryEmailMeta): InquiryEmail {
  const name = normalizeSingleLine(inquiry.name)
  const company = normalizeSingleLine(inquiry.company)
  const serviceLabels = inquiry.services.map(serviceLabel)
  const phone = inquiry.phone?.trim() ?? ''
  const reference = inquiry.reference?.trim() ?? ''
  const pageUrl = safePageUrl(meta.pageUrl)
  const submittedIso = meta.submittedAt.toISOString()
  const submittedToronto = torontoFormatter.format(meta.submittedAt)
  const timeline = formatTimeline(inquiry.timeline)
  const budget = budgetLabel(inquiry.budget)

  const subject = normalizeSingleLine(
    `New project inquiry — ${truncate(company, 80)} (${servicesSummary(serviceLabels)})`,
  )

  const rows: Row[] = [
    { label: 'Name', value: name },
    { label: 'Company', value: company },
    {
      label: 'Email',
      value: inquiry.email,
      html: `<a href="mailto:${escapeHtml(inquiry.email)}" style="color:#111111;">${escapeHtml(inquiry.email)}</a>`,
    },
    phone
      ? {
          label: 'Phone',
          value: phone,
          html: `<a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ''))}" style="color:#111111;">${escapeHtml(phone)}</a>`,
        }
      : { label: 'Phone', value: NOT_PROVIDED },
    { label: 'Services', value: serviceLabels.join(', ') },
    { label: 'Location', value: inquiry.location },
    { label: 'Budget', value: budget },
    { label: 'Timeline', value: timeline },
    ...(reference ? [{ label: 'Reference', value: reference }] : []),
  ]

  const messageHtml = escapeHtml(inquiry.message).replace(/\n/g, '<br>\n')
  const footerLines = [
    `Submitted ${escapeHtml(submittedToronto)} &middot; ${escapeHtml(submittedIso)}`,
    ...(pageUrl ? [`Sent from ${escapeHtml(pageUrl)}`] : []),
    'Sent by the project inquiry form on the Route44 website.',
  ]

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f2f2ee;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f2f2ee;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;background-color:#ffffff;border:1px solid #e2e2dc;">
            <tr>
              <td style="padding:24px 28px;background-color:#111111;">
                <div style="font-family:${FONT_STACK};font-size:12px;line-height:18px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#b8b8b0;">Route44 website</div>
                <div style="margin-top:6px;font-family:${FONT_STACK};font-size:22px;line-height:28px;font-weight:700;color:#ffffff;">New project inquiry</div>
                <div style="margin-top:4px;font-family:${FONT_STACK};font-size:15px;line-height:22px;color:#e6e6e0;">${escapeHtml(company)}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px 0;font-family:${FONT_STACK};font-size:14px;line-height:21px;color:#4a4a45;">
                Reply to this email to respond directly to ${escapeHtml(name)} (${escapeHtml(inquiry.email)}).
              </td>
            </tr>
            <tr>
              <td style="padding:12px 28px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(htmlRow).join('')}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 8px;font-family:${FONT_STACK};font-size:12px;line-height:20px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#6b6b66;">Project details</td>
            </tr>
            <tr>
              <td style="padding:0 28px 24px;font-family:${FONT_STACK};font-size:15px;line-height:24px;color:#111111;word-break:break-word;overflow-wrap:anywhere;">${messageHtml}</td>
            </tr>
            <tr>
              <td style="padding:16px 28px 24px;border-top:1px solid #e7e7e2;font-family:${FONT_STACK};font-size:12px;line-height:19px;color:#77776f;word-break:break-word;overflow-wrap:anywhere;">${footerLines.join('<br>\n')}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`

  const text = [
    'New project inquiry — Route44 website',
    '',
    ...rows.map((row) => `${row.label}: ${row.value}`),
    '',
    'Project details:',
    inquiry.message,
    '',
    '—',
    `Submitted: ${submittedToronto} (${submittedIso})`,
    ...(pageUrl ? [`Sent from: ${pageUrl}`] : []),
    `Reply to this email to respond directly to ${name}.`,
    '',
  ].join('\n')

  return { subject, html, text }
}
