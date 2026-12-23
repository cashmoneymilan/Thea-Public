import { type Currency, type ExchangeRates, convertCurrency } from "./exchange-rates.ts";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  GBP: "£",
  EUR: "€",
  CAD: "$",
};

/** Extract the numeric value from a formatted price string. Returns 0 if unparseable. */
export function parsePrice(s: string): number {
  if (!s) return 0;
  const cleaned = s.replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

/** Format a numeric amount or numeric string with the given currency's symbol. */
export function formatPriceValue(
  raw: string | number,
  currency: Currency = "USD"
): string {
  const num = typeof raw === "number" ? raw : parsePrice(raw);
  if (isNaN(num) || num === 0 && typeof raw === "string" && raw.replace(/[^0-9.]/g, "") === "") return "";
  const symbol = CURRENCY_SYMBOLS[currency];
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
  return `${symbol}${formatted}`;
}

/** Convert a formatted price string from one currency to another. Returns the new formatted string. */
export function convertPriceString(
  priceString: string,
  from: Currency,
  to: Currency,
  rates: ExchangeRates
): string {
  if (from === to) return priceString;
  const amount = parsePrice(priceString);
  if (amount === 0) return priceString;
  const converted = convertCurrency(amount, from, to, rates);
  return formatPriceValue(converted, to);
}

/** Normalize an arbitrary currency code (ISO or symbol) to one of the 4 supported codes. Defaults to USD. */
export function normalizeCurrency(input: string | null | undefined): Currency {
  if (!input) return "USD";
  const upper = input.toUpperCase().trim();
  if (upper === "USD" || upper === "US") return "USD";
  if (upper === "CAD" || upper === "CA") return "CAD";
  if (upper === "GBP" || upper === "UK" || upper === "GB") return "GBP";
  if (upper === "EUR" || upper === "EU") return "EUR";
  return "USD";
}
