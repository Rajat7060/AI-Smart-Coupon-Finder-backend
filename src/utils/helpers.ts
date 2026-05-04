export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function nowUnix(): number {
  return Math.floor(Date.now() / 1000);
}

export function sanitizeString(input: string): string {
  return input.replace(/[<>\"'&]/g, '').trim();
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Food & Dining',
  'Travel',
  'Beauty',
  'Home & Kitchen',
  'Sports',
  'Books',
  'Gaming',
  'Grocery',
  'Health',
  'General',
] as const;

export type Category = (typeof CATEGORIES)[number];
