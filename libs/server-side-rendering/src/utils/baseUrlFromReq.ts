/* eslint-disable import/no-extraneous-dependencies */
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';

export const baseUrlFromReq = (req: APIGatewayProxyEvent) => {
  // eslint-disable-next-line no-console
  console.log('req', req);
  const { host } = req.headers;
  if (!host) {
    throw new Error('Need a host header');
  }
  return (
    (host.startsWith('localhost') ? 'http://' : `https://`) + req.headers.host
  );
};
