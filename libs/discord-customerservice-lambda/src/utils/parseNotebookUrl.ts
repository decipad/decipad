import Boom from '@hapi/boom';

export function parseNotebookUrl(url: string) {
  const matchExp =
    /^https:\/\/(([a-zA-Z0-9]+)\.)?decipad.com\/workspaces\/([a-zA-Z0-9]+)\/pads\/([a-zA-Z0-9]+)(\?secret=[a-zA-Z0-9]+)*$/;
  const match = matchExp.exec(url);
  if (!(match && match[2] && match[3] && match[4])) {
    throw Boom.notAcceptable(`notebook url seems invalid: ${url}`);
  }
  const prEnvId = match[2] || 'alpha';
  const workspaceId = match[3];
  const notebookId = match[3];
  return {
    prEnvId,
    workspaceId,
    notebookId,
  };
}
