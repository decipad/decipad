/* eslint-disable import/no-extraneous-dependencies */
import { fetch } from '@decipad/fetch';
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { Session } from 'next-auth';
import { authCookieHeader } from './authCookieHeader';

export const sessionFromReq = async (
  req: APIGatewayProxyEvent
): Promise<Session> => {
  const res = await fetch('/api/auth/session', {
    headers: authCookieHeader(req.cookies ?? []),
  });
  if (!res.ok) {
    throw new Error(`session request failed with ${await res.text()}`);
  }
  return res.json();
};
