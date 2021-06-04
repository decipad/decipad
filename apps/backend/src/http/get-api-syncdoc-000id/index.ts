import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import handle from '../../../lib/handle';
import tables from '../../../lib/tables';
import auth from '../../../lib/auth';
import { isAuthorized } from '../../../lib/authorization';
import { decode } from '../../../lib/resource';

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
