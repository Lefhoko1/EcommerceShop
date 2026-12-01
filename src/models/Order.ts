/**
 * MODEL — Order and customer types, plus validation rules for checkout.
 */
import type { CartTotals } from './Cart';

export interface CustomerDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export type CustomerField = keyof CustomerDetails;
export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export interface OrderLine {
  readonly productId: string;
  readonly name: string;
  readonly unitPriceCents: number;
  readonly quantity: number;
}

export interface Order {
  readonly id: string;
  /** ISO date string. */
  readonly createdAt: string;
  readonly customer: CustomerDetails;
  readonly lines: readonly OrderLine[];
  readonly totals: CartTotals;
}

export const EMPTY_CUSTOMER: CustomerDetails = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  postalCode: '',
  country: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/;

/** Validates a single field. Returns an error message, or undefined when valid. */
export function validateCustomerField(field: CustomerField, raw: string): string | undefined {
  const value = raw.trim();
  switch (field) {
    case 'fullName':
      if (!value) return 'Please enter your full name.';
      if (value.length < 2) return 'Name looks too short.';
      return undefined;
    case 'email':
      if (!value) return 'Please enter your email address.';
      if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
      return undefined;
    case 'address':
      if (!value) return 'Please enter your street address.';
      return undefined;
    case 'city':
      if (!value) return 'Please enter your city.';
      return undefined;
    case 'postalCode':
      if (!value) return 'Please enter your postal code.';
      if (!POSTAL_PATTERN.test(value)) return 'Please enter a valid postal code.';
      return undefined;
    case 'country':
      if (!value) return 'Please choose your country.';
      return undefined;
  }
}

export function validateCustomer(customer: CustomerDetails): ValidationErrors<CustomerDetails> {
  const errors: ValidationErrors<CustomerDetails> = {};
  (Object.keys(customer) as CustomerField[]).forEach((field) => {
    const error = validateCustomerField(field, customer[field]);
    if (error) errors[field] = error;
  });
  return errors;
}
