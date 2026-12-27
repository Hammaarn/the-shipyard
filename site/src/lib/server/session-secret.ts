/** Session signing key. There is no fallback: a key in a public repo lets anyone forge a login. */
export function getSessionSecret(): string | null {
  return process.env.SESSION_SECRET || null;
}
