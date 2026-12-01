/**
 * MODEL — Money helpers. All amounts are integer minor units (cents).
 */

/** Formats minor units with a currency symbol, e.g. (2800, "$") → "$28.00". */
export function formatMoney(minor: number, currency: string): string {
  const n = (Number.isFinite(minor) ? minor : 0) / 100;
  const [whole, cents] = Math.abs(n).toFixed(2).split('.');
  const grouped = (whole ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${n < 0 ? '-' : ''}${currency}${grouped}.${cents}`;
}

/** Parses user-typed money ("$1,250.50") into minor units. Invalid input → 0. */
export function parseMoney(text: string): number {
  const n = Number(String(text).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? Math.max(0, Math.round(n * 100)) : 0;
}

/** Minor units → plain decimal string for form inputs ("28.00"). */
export const toDecimalString = (minor: number): string => (minor / 100).toFixed(2);
