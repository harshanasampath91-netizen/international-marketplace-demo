import type { CurrencyCode, CurrencyConfig } from "@/types";

export const INITIAL_CURRENCIES: CurrencyConfig[] = [
  { code: "USD", name: "US Dollar", symbol: "$", decimalPlaces: 2, rateFromUSD: 1, isActive: true, isBase: true },
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs. ", decimalPlaces: 0, rateFromUSD: 298.5, isActive: true, isBase: false },
  { code: "AED", name: "UAE Dirham", symbol: "AED ", decimalPlaces: 2, rateFromUSD: 3.6725, isActive: true, isBase: false },
  { code: "EUR", name: "Euro", symbol: "€", decimalPlaces: 2, rateFromUSD: 0.92, isActive: true, isBase: false },
  { code: "GBP", name: "British Pound", symbol: "£", decimalPlaces: 2, rateFromUSD: 0.785, isActive: true, isBase: false },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", decimalPlaces: 2, rateFromUSD: 1.52, isActive: true, isBase: false },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", decimalPlaces: 2, rateFromUSD: 1.38, isActive: true, isBase: false },
  { code: "INR", name: "Indian Rupee", symbol: "₹", decimalPlaces: 0, rateFromUSD: 84.4, isActive: true, isBase: false },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR ", decimalPlaces: 2, rateFromUSD: 3.75, isActive: true, isBase: false },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", decimalPlaces: 2, rateFromUSD: 1.34, isActive: true, isBase: false },
];

/**
 * Converts an amount from seller's original base currency to USD using configured rates.
 * Preserves the original base price in the database untouched.
 */
export function convertToUSD(
  amount: number,
  fromCurrency: CurrencyCode,
  currencies: CurrencyConfig[]
): number {
  const from = currencies.find((c) => c.code === fromCurrency);
  if (!from || from.rateFromUSD <= 0) return amount;
  return amount / from.rateFromUSD;
}

/**
 * Converts an amount from seller's original base currency to target display currency.
 */
export function convertCurrency(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  currencies: CurrencyConfig[]
): number {
  if (fromCurrency === toCurrency) return amount;
  const usd = convertToUSD(amount, fromCurrency, currencies);
  const target = currencies.find((c) => c.code === toCurrency);
  if (!target) return usd;
  return usd * target.rateFromUSD;
}

export function formatMoney(
  amount: number,
  currencyCode: CurrencyCode,
  currencies: CurrencyConfig[]
): string {
  const cfg = currencies.find((c) => c.code === currencyCode);
  const decimals = cfg?.decimalPlaces ?? 2;
  const symbol = cfg?.symbol ?? `${currencyCode} `;
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${symbol}${formatted}`;
}

/**
 * Supported settlement currencies per payment provider.
 * Explicitly distinguishes display estimate vs actual gateway settlement currency.
 */
export const GATEWAY_SETTLEMENT_CURRENCIES: Record<string, CurrencyCode[]> = {
  stripe_demo: ["USD", "EUR", "GBP", "AUD", "CAD", "SGD", "AED"],
  paypal_demo: ["USD", "EUR", "GBP", "AUD", "CAD", "SGD"],
  cod_demo: ["LKR", "AED", "INR", "SAR"],
  regional_demo: ["LKR", "INR", "AED", "SAR"],
};

export function resolveSettlementCurrency(
  paymentMethod: string,
  preferredCurrency: CurrencyCode
): CurrencyCode {
  const supported = GATEWAY_SETTLEMENT_CURRENCIES[paymentMethod] ?? ["USD"];
  if (supported.includes(preferredCurrency)) return preferredCurrency;
  return supported[0];
}
