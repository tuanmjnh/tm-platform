export interface NormalizePhoneOptions {
  /** Normalize leading Vietnamese country code `84...` (when >= 10 digits) to `0...`. Defaults to `true`. */
  normalizeVnCountryCode?: boolean
}

export interface OrderLineMathInput {
  quantity: number
  unitPrice: number
}

export interface OrderLinesSummary {
  subtotal: number
  totalQuantity: number
}

/**
 * Strips non-digit characters from phone numbers and optionally normalizes leading
 * `84` country prefixes to `0` for order/customer lookups across TM-Admin and TM-Site.
 */
export function normalizePhoneDigits(
  raw: string,
  options: NormalizePhoneOptions = {}
): string {
  if (typeof raw !== 'string') return ''
  const digits = raw.replace(/\D/g, '')
  if (options.normalizeVnCountryCode !== false && digits.startsWith('84') && digits.length >= 10) {
    return `0${digits.slice(2)}`
  }
  return digits
}

/**
 * Computes pure non-negative line total (`quantity * unitPrice`) with finite clamping.
 * Does not assume tax, discount, or currency unit conversions (`R-06` safe).
 */
export function calculateOrderLineTotal(quantity: number, unitPrice: number): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0
  const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0
  return safeQty * safePrice
}

/**
 * Aggregates line totals and total item quantities without imposing app-specific promo or shipping rules (`D5`).
 */
export function summarizeOrderLines(lines: readonly OrderLineMathInput[]): OrderLinesSummary {
  let subtotal = 0
  let totalQuantity = 0
  for (const line of lines) {
    const qty = Number.isFinite(line.quantity) && line.quantity > 0 ? Math.floor(line.quantity) : 0
    totalQuantity += qty
    subtotal += calculateOrderLineTotal(qty, line.unitPrice)
  }
  return { subtotal, totalQuantity }
}
