export function getEmailDomain(email: string): string | undefined {
  if (!email.includes('@')) return undefined;

  return email.split('@').at(-1);
}

export function isInternalEmail(email: string | null | undefined): boolean {
  if (email == null) return false;
  const domain = getEmailDomain(email);
  if (!domain) return false;

  return domain === 'decipad.com' || domain === 'n1n.co';
}
