/**
 * Price formatting. Inputs are integer cents.
 */
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** 18789 -> "$187.89" */
export const formatMoney = (cents: number) => usd.format(cents / 100);

/** Like formatMoney, but zero reads as "FREE". */
export const formatPrice = (cents: number, suffix = '') =>
  cents === 0 ? 'FREE' : formatMoney(cents) + suffix;
