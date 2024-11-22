export const parseConnectionName = (
  name: string
): [workspaceId: string, realm: string, provider: string] => {
  const parts = name
    .split('/')
    .filter(Boolean)
    .map((p) => decodeURIComponent(p));

  const [workspaceId, realm, provider] = parts;
  if (!workspaceId || !realm || !provider) {
    throw new Error(`Invalid connection name ${name}`);
  }

  return [workspaceId, realm, provider];
};
