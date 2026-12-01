/**
 * VIEW CONVERTERS — pure display formatting (the equivalent of IValueConverter in XAML MVVM).
 */
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' });

export const formatMoney = (cents: number): string => currency.format(cents / 100);

export const formatDate = (iso: string): string => dateFormat.format(new Date(iso));

export const formatCount = (n: number): string => new Intl.NumberFormat('en-US').format(n);
