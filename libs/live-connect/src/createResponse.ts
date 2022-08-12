import { RPCResponse } from './types';

export const createResponse = (resp: RPCResponse): Response => {
  return new Response(resp.body, resp);
};

export const createRPCResponse = (
  body: string,
  resp: Response
): RPCResponse => {
  return {
    headers: resp.headers,
    body,
    ok: resp.ok,
    redirected: resp.redirected,
    status: resp.status,
    statusText: resp.statusText,
    type: resp.type,
    url: resp.url,
  };
};
