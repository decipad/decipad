// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function isAllowedToLogIn(email?: string): Promise<boolean> {
  if (!email) {
    return false;
  }

  return true;
}
