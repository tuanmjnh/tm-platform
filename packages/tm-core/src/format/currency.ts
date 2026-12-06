export interface CurrencyDisplayOptions {
  /** Currency symbol (e.g. '₫', '$', '€'). Falls back to currencyCode if omitted. */
  symbol?: string
  /** ISO currency code used when `symbol` is empty or omitted. */
  currencyCode?: string
  /** Number of decimal places to format (`0` or `2`). Defaults to `0`. */
  decimalPlaces?: 0 | 2
  /** Placement relative to formatted digits. Defaults to `'suffix'`. */
  position?: 'suffix' | 'prefix'
  /** Whether to insert a space between the number and symbol. Defaults to `true`. */
  space?: boolean
  /** BCP 47 locale passed to `Intl.NumberFormat`. Defaults to `'vi-VN'`. */
  numberFormat?: string
  /** Returned when `amount` is null/undefined/NaN. Defaults to `'0'`. */
  fallback?: string
}

/**
 * Formats a public numeric amount according to explicit display settings.
 *
 * Respects `R-06`: never performs implicit minor-unit scaling or FX conversion.
 * Callers must pass the exact numeric value and matching `decimalPlaces` / `symbol`.
 */
export function formatCurrencyAmount(
  amount: number | string | null | undefined,
  options: CurrencyDisplayOptions = {}
): string {
  const {
    symbol,
    currencyCode = 'VND',
    decimalPlaces = 0,
    position = 'suffix',
    space = true,
    numberFormat = 'vi-VN',
    fallback = '0'
  } = options

  if (amount === undefined || amount === null || amount === '') {
    return fallback
  }

  const num = typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(num)) {
    return fallback
  }

  const formatted = new Intl.NumberFormat(numberFormat || 'vi-VN', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces
  }).format(num)

  const unit = (symbol ?? currencyCode ?? '').trim()
  if (!unit) return formatted

  const sep = space ? ' ' : ''
  return position === 'prefix' ? `${unit}${sep}${formatted}` : `${formatted}${sep}${unit}`
}
