export const DEFAULT_CURRENCY = "INR";

export function formatMoney(amount: number, currency: string = DEFAULT_CURRENCY, opts: Intl.NumberFormatOptions = {}) {
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
    ...opts
  }).format(Number(amount || 0));
}