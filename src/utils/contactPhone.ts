export const PRIMARY_WHATSAPP_DIGITS = '918493002877'
export const DEFAULT_WHATSAPP_DIGITS = PRIMARY_WHATSAPP_DIGITS

export const SUPPORTED_WHATSAPP_NUMBERS = [
  { digits: PRIMARY_WHATSAPP_DIGITS, display: '+91 84930 02877' },
] as const

function normalizeSingleNumber(raw?: string): string | null {
  const digits = (raw ?? '').replace(/\D/g, '')
  if (!digits || digits.length < 10) return null
  if (digits.length === 10) return `91${digits}`
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`
  return digits
}

/**
 * Splits a single or comma/newline-separated phone string into unique, normalized
 * WhatsApp digit strings. Falls back to `[DEFAULT_WHATSAPP_DIGITS]` when empty.
 */
export function parseContactPhones(raw?: string): string[] {
  const parts = (raw ?? '')
    .split(/[,;\n]+/)
    .map((part) => normalizeSingleNumber(part))
    .filter((digits): digits is string => Boolean(digits))
  const unique = Array.from(new Set(parts))
  return unique.length > 0 ? unique : [DEFAULT_WHATSAPP_DIGITS]
}

/**
 * Normalizes a phone or multi-number WhatsApp input into a single digits-only number
 * suitable for `https://wa.me/<digits>`. Falls back to the primary concierge number
 * when the input is empty or too short to be valid.
 */
export function normalizeWhatsAppNumber(raw?: string): string {
  return parseContactPhones(raw)[0]
}

/**
 * Formats a normalized phone number for readable UI display (e.g. `+91 84930 02877`).
 */
export function formatDisplayPhone(raw?: string): string {
  const digits = normalizeWhatsAppNumber(raw)
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
  }
  return `+${digits}`
}

/**
 * Returns a sanitized `tel:+...` href for the given phone number.
 */
export function buildTelUrl(raw?: string): string {
  return `tel:+${normalizeWhatsAppNumber(raw)}`
}

/**
 * Builds a `https://wa.me/<digits>?text=...` URL routed to the package handler's
 * primary number (or the default concierge number if unset).
 */
export function buildWhatsAppUrl(phone: string | undefined, message: string): string {
  const target = normalizeWhatsAppNumber(phone)
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`
}
