import stringify from 'json-stringify-safe';
import { fetch } from '@decipad/fetch';

const tokenTimeoutMs = 60 * 1000;

async function wsAddress(notebookId: string): Promise<string> {
  return `${await (await fetch('/api/ws'))?.text()}?doc=${encodeURIComponent(
    notebookId
  )}&protocol=agent-chat-1`;
}

async function fetchToken(): Promise<string> {
  const resp = await fetch(`/api/auth/token?for=pubsub`);
  if (!resp?.ok) {
    throw new Error(
      `Error fetching token: response code was ${resp.status}: ${
        resp.statusText
      }. response was ${(await resp?.text()) || stringify(resp)}`
    );
  }
  return resp?.text();
}

export const connect = async (notebookId: string): Promise<WebSocket> => {
  let token: string;
  let tokenTime: number | undefined;

  const isTokenStale = () =>
    tokenTime == null || Date.now() - tokenTime > tokenTimeoutMs;

  const getToken = async () => {
    if (isTokenStale()) {
      token = await fetchToken();
    }
    return token;
  };

  const serverUrl = await wsAddress(notebookId);

  return new WebSocket(serverUrl, await getToken());
};
