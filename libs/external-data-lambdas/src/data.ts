import {
  ExternalDataSourceRecord,
  ExternalKeyRecord,
  Handler,
  User,
} from '@decipad/backendtypes';
import { expectAuthenticated } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import { APIGatewayProxyResultV2 } from 'aws-lambda';
import fetch from 'isomorphic-fetch';
import { debug } from './debug';

const checkAccess = async (
  user: User | undefined,
  externalDataSource: ExternalDataSourceRecord
): Promise<void> => {
  if (!user) {
    throw Boom.forbidden('Needs authentication');
  }

  const resource = `/pads/${externalDataSource.padId}`;
  await expectAuthorized({ resource, user, permissionType: 'READ' });
};

const fetchExternalDataSource = async (
  id: string
): Promise<ExternalDataSourceRecord | undefined> => {
  const data = await tables();
  return data.externaldatasources.get({ id });
};

const byLastError = (a: ExternalKeyRecord, b: ExternalKeyRecord) => {
  return (a.lastError ? 1 : 0) - (b.lastError ? 1 : 0);
};

const getAccessKey = async (
  externalDataSource: ExternalDataSourceRecord
): Promise<ExternalKeyRecord | undefined> => {
  const resource = `/pads/${externalDataSource.padId}`;
  const data = await tables();
  const keys = (
    await data.externaldatasourcekeys.query({
      IndexName: 'byResource',
      KeyConditionExpression: 'resource_uri = :resource_uri',
      ExpressionAttributeValues: {
        ':resource_uri': resource,
      },
    })
  ).Items;

  return keys.sort(byLastError)[0];
};

const markKeyAsErrored = async (key: ExternalKeyRecord, error: string) => {
  const data = await tables();
  // eslint-disable-next-line no-param-reassign
  key.lastError = error;
  await data.externaldatasourcekeys.put(key);
};

const proxy = async (
  dataSource: ExternalDataSourceRecord,
  key: ExternalKeyRecord,
  url?: string
): Promise<APIGatewayProxyResultV2> => {
  const req = {
    headers: {
      Authorization: `${key.token_type} ${key.access_token}`,
    },
  };
  const reqUrl = url ?? dataSource.externalId;
  debug(`proxying ${reqUrl}`, req);
  const resp = await fetch(reqUrl, req);
  const body = Buffer.from(await resp.arrayBuffer());
  debug('response from %s: %s', reqUrl, body.toString('utf-8'));

  if (resp.status >= 300) {
    await markKeyAsErrored(key, body.toString('utf-8'));
  }

  return {
    statusCode: resp.status,
    body: body.toString('base64'),
    isBase64Encoded: true,
  };
};

export const data: Handler = async (event) => {
  const externalDataSourceId = getDefined(getDefined(event.pathParameters).id);

  const externalDataSource = await fetchExternalDataSource(
    externalDataSourceId
  );
  if (!externalDataSource) {
    return {
      statusCode: 404,
      body: 'No such data source',
    };
  }

  const [{ user }] = await expectAuthenticated(event);
  await checkAccess(user, externalDataSource);

  const key = await getAccessKey(externalDataSource);
  if (!key) {
    throw Boom.forbidden('Needs authentication');
  }

  const url = event.queryStringParameters?.url;

  return proxy(externalDataSource, key, url);
};
