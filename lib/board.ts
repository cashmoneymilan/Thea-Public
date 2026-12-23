import { PRODUCT_DECISION_STATES, isFinanciallyCommitted, isProductDecisionState, type ProductDecisionState } from "./artifact-state.ts";
import { convertCurrency, sampleRates, type Currency } from "./exchange-rates.ts";
import { parsePrice, formatPriceValue } from "./currency.ts";

export interface Item {
  id: string; description: string; src: string; price: string; currency: string; kind: string;
}
export interface Fund {
  bankName: string; bankBalance: number; currency: Currency;
  choices: Record<string, ProductDecisionState>;
}

export function nextChoice(current?: ProductDecisionState) {
  const index = PRODUCT_DECISION_STATES.indexOf(current ?? "dreaming");
  return PRODUCT_DECISION_STATES[(index + 1) % PRODUCT_DECISION_STATES.length];
}

export function money(amount: number, from: Currency, to: Currency) {
  return Math.round(convertCurrency(amount, from, to, sampleRates) * 100) / 100;
}

export function readFund(value: string | null, initial: Fund, items: Item[]): Fund {
  if (!value) return initial;
  try {
    const data = JSON.parse(value);
    if (typeof data.bankName !== "string" || !Number.isFinite(data.bankBalance)
        || data.bankBalance < 0 || !Object.hasOwn(sampleRates.rates, data.currency)) return initial;
    const choices: Fund["choices"] = {};
    for (const item of items) {
      const saved = data.choices?.[item.id];
      if (item.kind === "product" && item.price && isProductDecisionState(saved)) choices[item.id] = saved;
    }
    return {bankName:data.bankName, bankBalance:data.bankBalance, currency:data.currency, choices};
  } catch { return initial; }
}

export function budget(items: Item[], fund: Fund, spaceName: string) {
  const selected = items.filter(i => i.kind === "product" && i.price && isFinanciallyCommitted(fund.choices[i.id]));
  let cents = 0;
  const pricedItems = selected.map(i => {
    const price = money(parsePrice(i.price), i.currency as Currency, fund.currency);
    cents += Math.round(price * 100);
    return { description: i.description, spaceName, price: formatPriceValue(price, fund.currency) };
  });
  return {totalDeductions: cents / 100, pricedItems};
}
