export type Currency = "USD" | "GBP" | "EUR" | "CAD";

export interface ExchangeRates {
  base: Currency;
  rates: Record<Currency, number>;
  timestamp: number;
}

// These are the fixed example rates from the original preview. No market data is fetched.
export const sampleRates: ExchangeRates = {
  base: "USD",
  rates: { USD: 1, GBP: 0.75, EUR: 0.86, CAD: 1.39 },
  timestamp: 0,
};

/** Convert an amount from one currency to another */
export function convertCurrency(
  amount: number,
  from: Currency,
  to: Currency,
  rates: ExchangeRates
): number {
  if (from === to) return amount;
  // Convert to USD first, then to target
  const inUsd = amount / rates.rates[from];
  return inUsd * rates.rates[to];
}
