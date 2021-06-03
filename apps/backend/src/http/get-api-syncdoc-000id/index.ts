import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import handle from '@architect/shared/handle';
import tables from '@architect/shared/tables';
import auth from '@architect/shared/auth';
import { isAuthorized } from '@architect/shared/authorization';
import { decode } from '@architect/shared/resource';

exports.handler = handle(async (event: APIGatewayProxyEvent) => {
  const { user } = await auth(event);

  const id = decode(event.pathParameters?.id!);
  if (!user || !(await isAuthorized(id, user, 'WRITE'))) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const data = await tables();
  let doc = await data.syncdoc.get({ id });
  if (!doc) {
    return null;
  }
  return doc.latest;
});
