export function validateCouponCode(code: string): boolean {
  const pattern = /^[A-Za-z0-9-]{3,20}$/;
  return pattern.test(code);
}

export function sanitizeQuery(query: string): string {
  return query.trim().toLowerCase().substring(0, 200);
}
