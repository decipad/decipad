import tables from '@decipad/services/tables';

export async function isAllowedToLogIn(_email?: string): Promise<boolean> {
  if (process.env.NODE_ENV === 'testing') {
    return true;
  }
  if (!_email) {
    return false;
  }
  const data = await tables();
  const email = _email.toLowerCase();
  const emailKey = await data.userkeys.get({ id: `email:${email}` });
  if (emailKey != null) {
    return true;
  }
  return (await data.allowlist.get({ id: email })) != null;
}
