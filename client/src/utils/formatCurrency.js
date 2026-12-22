/**
 * Formats a numeric value in Indian Rupee format (e.g. ₹10,000, ₹1,25,000).
 * - Shows ₹0 for 0, null, undefined, or NaN.
 * - Shows two decimals only when the amount has paise (e.g. ₹10,000.50).
 */
export function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return '₹0';

  const hasPaise = Math.abs(num % 1) > 1e-6;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: hasPaise ? 2 : 0
  }).format(num);

  return `₹${formatted}`;
}

/**
 * Normalizes any rupee amounts inside plain-text system notices
 * (e.g. "Fee payment received: ₹10000 for Tuition" -> "Fee payment received: ₹10,000 for Tuition").
 */
export function formatCurrencyInText(text) {
  if (typeof text !== 'string' || !text.includes('₹')) return text;
  return text.replace(/₹\s?([\d,]+(?:\.\d{1,2})?)/g, (_, rawNum) => {
    const cleaned = rawNum.replace(/,/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? formatINR(parsed) : `₹${rawNum}`;
  });
}
