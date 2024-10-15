import stringify from 'json-stringify-safe';
import { pingDatabase, runUserQuery } from '@decipad/backend-external-db';
import { getDefined } from '@decipad/utils';
import { app } from '@decipad/backend-config';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import { resource } from '@decipad/backend-resources';
import handle from '../handle';
import type { ExternalDataSourceRecord } from '../../types';

const fetchSecrets = async (
  workspaceId: string
): Promise<Record<string, string>> => {
  const data = await tables();
  return Object.fromEntries(
    (
      await data.secrets.query({
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspaceId,
        },
      })
    ).Items.map((secret) => {
      return [secret.name, secret.secret];
    })
  );
};

const replaceWithSecrets = (
  template: string,
  secrets: Record<string, string>
): string => {
  if (!template) {
    return template;
  }
  const cTemplate = Handlebars.compile(template, {
    strict: true,
    preventIndent: true,
  });
  return cTemplate({ secrets });
};

const notebook = resource('notebook');
const workspace = resource('workspace');

const fetchExternalDataSource = async (
  id: string
): Promise<ExternalDataSourceRecord | undefined> => {
  const data = await tables();
  return data.externaldatasources.get({ id });
};

export const handler = handle(async (event, user) => {
  console.log('made it to handler');
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);
  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    throw Boom.notFound(
      `Could not find external data source with id ${externalDataSourceId}`
    );
  }

  if (externalDataSource.workspace_id) {
    await workspace.expectAuthorized({
      minimumPermissionType: 'READ',
      recordId: externalDataSource.workspace_id,
      user,
    });
  } else if (externalDataSource.padId) {
    await notebook.expectAuthorized({
      minimumPermissionType: 'READ',
      recordId: externalDataSource.padId,
      user,
    });
  } else {
    throw Boom.illegal(
      'External data source should have a workspace_id or padId'
    );
  }

  let { body: requestBody } = event;
  if (event.isBase64Encoded && requestBody) {
    requestBody = Buffer.from(requestBody, 'base64').toString('utf8');
  }
  const secrets = externalDataSource.workspace_id
    ? await fetchSecrets(externalDataSource.workspace_id)
    : {};

  const requestBodyWithSecrets =
    requestBody && replaceWithSecrets(requestBody, secrets);

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: stringify(
      requestBodyWithSecrets
        ? await runUserQuery(
            externalDataSource.externalId,
            requestBodyWithSecrets
          )
        : {
            url: app().urlBase + event.rawPath,
            ...(await pingDatabase(externalDataSource.externalId)),
          }
    ),
  };
});
