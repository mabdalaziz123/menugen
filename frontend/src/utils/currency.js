export const DEFAULT_CURRENCY = 'SYP';
export const CURRENCY_SYMBOL = 'ل.س.ج';
export const CURRENCY_LABEL = 'ليرة سورية';

const CURRENCIES = {
  SYP: { locale: 'ar-SY', symbol: CURRENCY_SYMBOL, label: CURRENCY_LABEL },
};

export const formatPrice = (amount, currencyCode = DEFAULT_CURRENCY) => {
  const config = CURRENCIES.SYP;
  const value = parseFloat(amount);
  if (Number.isNaN(value)) return '—';

  const formatted = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

  return `${formatted} ${config.symbol}`;
};

/** @deprecated العملة ثابتة — ل.س.ج فقط */
export const CURRENCY_OPTIONS = [{ code: DEFAULT_CURRENCY, label: CURRENCY_LABEL }];

export default formatPrice;
