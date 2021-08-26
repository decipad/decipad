import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2,
} from 'aws-lambda';
import {
  ExternalDataSourceRecord,
  ExternalKeyRecord,
} from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { authenticate } from '@decipad/services/authentication';
import { isAuthorized } from '@decipad/services/authorization';
import { provider as getProvider, encodeTable } from '@decipad/externaldata';
import handle from '../handle';
import getDefined from '../../common/get-defined';

async function checkAccess(
  event: APIGatewayProxyEvent
): Promise<void | APIGatewayProxyResultV2> {
  const { user } = await authenticate(event);
  if (!user) {
    return {
      statusCode: 401,
      body: 'Needs authentication',
    };
  }

  const { id } = event.pathParameters || {};
  if (!id) {
    return {
      statusCode: 401,
      body: 'missing parameters',
    };
  }
  const resource = `/externaldatasources/${id}`;
  if (!(await isAuthorized(resource, user, 'READ'))) {
    return {
      statusCode: 403,
      body: 'Needs authorization',
    };
  }

  return undefined;
}

async function getAccessKeys(externalSourceId: string) {
  const data = await tables();

  const keys = (
    await data.externaldatasourcekeys.query({
      IndexName: 'byExternalDataSourceAndStatus',
      KeyConditionExpression:
        'externaldatasource_id = :externaldatasource_id and status_code = :status_code',
      ExpressionAttributeValues: {
        ':externaldatasource_id': externalSourceId,
        ':status_code': 'ACTIVE',
      },
    })
  ).Items;

  return keys;
}

async function fetchExternalDataSource(
  id: string
): Promise<ExternalDataSourceRecord | undefined> {
  const data = await tables();
  return data.externaldatasources.get({ id });
}

async function fetchData(
  event: APIGatewayProxyEvent,
  id: string,
  source: ExternalDataSourceRecord,
  key: ExternalKeyRecord
): Promise<APIGatewayProxyResultV2> {
  const options = {
    useThirdPartyUrl: event.headers['x-use-third-party-test-server'],
  };

  const provider = getProvider(source.provider);
  const table = await provider.fetch(source.externalId, key, options);
  console.log('TABLE (arrow):', table);
  return {
    statusCode: 200,
    body: encodeTable(table),
    isBase64Encoded: true,
    headers: {
      'Content-Type': 'application/x-apache-arrow-stream',
    },
  };
}

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResultV2> => {
    const ret = await checkAccess(event);
    if (ret) {
      return ret;
    }

    const id = getDefined(getDefined(event.pathParameters).id);
    const keys = await getAccessKeys(id);
    if (!keys.length) {
      return {
        statusCode: 401,
        body: 'Needs authentication',
      };
    }

    const dataSource = await fetchExternalDataSource(id);
    if (!dataSource) {
      return {
        statusCode: 404,
        body: 'No such data source',
      };
    }

    const fetchResult = await fetchData(
      event,
      id,
      dataSource,
      getDefined(keys[0])
    );
    return fetchResult;
  }
);
