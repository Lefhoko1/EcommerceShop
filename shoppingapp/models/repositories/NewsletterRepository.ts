/**
 * MODEL — Newsletter sign-ups from the landing page (newsletter/<email>).
 */
import type { DocumentStore } from '../data/DocumentStore';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string): boolean => EMAIL.test(email.trim());

export class NewsletterRepository {
  constructor(private readonly store: DocumentStore) {}

  async subscribe(email: string, now: string): Promise<void> {
    const clean = email.trim().toLowerCase();
    if (!isValidEmail(clean)) throw new Error('Please enter a valid email address.');
    await this.store.set(`newsletter/${encodeURIComponent(clean)}`, { email: clean, at: now });
  }
}
