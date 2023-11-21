import { LogRecord, User } from '@decipad/backendtypes';
import { expectAuthenticated } from '@decipad/services/authentication';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import tables, { allPages } from '@decipad/tables';
import handle from '../handle';

const outputJSON = (json: string) =>
  JSON.stringify(JSON.parse(json), null, '\t');

const outputEntry = (entry: LogRecord): string => {
  return `${new Date((entry.createdAt ?? 0) * 1000).toISOString()}: ${
    entry.source
  }: ${outputJSON(entry.content)}
`;
};

async function checkAccess(user: User | undefined) {
  if (!user) {
    throw Boom.forbidden('Needs authentication');
  }

  const data = await tables();
  const superAdmin = await data.superadminusers.get({ id: user.id });
  if (!superAdmin) {
    throw Boom.forbidden('user is not in the superadmins list');
  }
}

function getTemplate(nextLink: string, content: string): string {
  return `
<!doctype html>
<html lang="en">
  <head>
    <title>Pad Logs</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <a href="${nextLink}">Next</a>
    <pre>
      <code>
        ${content}
      </code>
    </pre>
  </body>
</html>
`;
}

export const handler = handle(async (event) => {
  const padId = getDefined(getDefined(event.pathParameters).padid);

  const [{ user }] = await expectAuthenticated(event);
  await checkAccess(user);

  const id = event.queryStringParameters?.id;

  const data = await tables();
  let output = '';
  let lastId: string | undefined;

  for await (const entry of allPages(data.logs, {
    KeyConditionExpression: '#resource = :resource',
    ExpressionAttributeNames: {
      '#resource': 'resource',
    },
    ExpressionAttributeValues: {
      ':resource': `/pads/${padId}`,
    },
    ExclusiveStartKey: id,
    Limit: 50,
  })) {
    if (entry) {
      output += outputEntry(entry);
      lastId = entry.id;
    }
  }

  const questionMarkIndex = event.rawPath.indexOf('?');
  console.log(event.rawPath);

  const nextLink =
    questionMarkIndex === -1
      ? '#'
      : `${event.rawPath.slice(0, questionMarkIndex)}${
          lastId != null ? `?id=${lastId}` : ''
        }`;

  return {
    statusCode: 200,
    headers: {
      'content-type': 'text/html',
    },
    body: getTemplate(nextLink, output),
  };
});
