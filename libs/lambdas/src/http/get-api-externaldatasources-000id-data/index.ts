import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { HttpResponse } from '@architect/functions';
import tables from '@decipad/services/tables';
import { authenticate } from '@decipad/services/authentication';
import { isAuthorized } from '@decipad/services/authorization';
import handle from '../handle';
import timestamp from '../../common/timestamp';

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<HttpResponse> => {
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

    const data = await tables();
    const externalDataSource = await data.externaldatasources.get({ id });
    if (!externalDataSource) {
      return {
        statusCode: 404,
        body: 'Not found',
      };
    }

    const keys = (
      await data.externaldatasourcekeys.query({
        IndexName: 'byExternalDataSourceAndStatus',
        KeyConditionExpression:
          'externaldatasource_id = :externaldatasource_id and statusCode = :statusCode',
        FilterExpression: 'expiresAt < :now',
        ExpressionAttributeValues: {
          ':externaldatasource_id': id,
          ':statusCode': 'ACTIVE',
          ':now': `${timestamp()}`,
        },
      })
    ).Items;

    if (!keys.length) {
      return {
        statusCode: 401,
        body: 'Needs authentication',
      };
    }

    return {
      statusCode: 401,
      body: 'Needs authentication',
    };
  }
);
