import {
  ExternalDataSourceRecord,
  ExternalKeyRecord,
  User,
} from '@decipad/backendtypes';
import { expectAuthenticated } from '@decipad/services/authentication';
import { expectAuthorized } from '@decipad/services/authorization';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import Boom from '@hapi/boom';
import { APIGatewayProxyResultV2, Handler } from 'aws-lambda';
import fetch from 'isomorphic-fetch';
import handle from '../handle';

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

  return keys[0];
};

const proxy = async (
  dataSource: ExternalDataSourceRecord,
  key: ExternalKeyRecord,
  url?: string
): Promise<APIGatewayProxyResultV2> => {
  const resp = await fetch(url ?? dataSource.externalId, {
    headers: {
      Authorization: `Bearer ${key.access_token}`,
    },
  });
  const body = await resp.arrayBuffer();
  return {
    statusCode: resp.status,
    body: Buffer.from(body).toString('base64'),
    isBase64Encoded: true,
  };
};

export const handler: Handler = handle(async (event) => {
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
});
