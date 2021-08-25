import fetch from 'isomorphic-fetch';
import { ExternalKeyRecord } from '@decipad/backendtypes';
import { app } from '@decipad/config';

interface ErrorResponseBody {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

interface RequestResponse {
  contentType?: string;
  statusCode?: number;
  body: string | JSON;
}

export async function request(
  url: string,
  key: ExternalKeyRecord,
  json = false
): Promise<RequestResponse> {
  const config = app();
  const fetchOptions = {
    method: 'GET',
    headers: {
      Authorization: `${key.token_type || 'Bearer'} ${key.access_token}`,
      Referer: config.urlBase, // Google APIs require a referer header
    },
  };
  console.log('fetch options:', fetchOptions);
  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    await handleResponseError(response);
  }

  return {
    contentType: response.headers.get('content-type'),
    statusCode: response.status,
    body: await (json ? response.json() : response.text()),
  };
}

async function handleResponseError(response: ReturnType<typeof fetch>) {
  const responseBodyString = await response.text();
  let responseBodyJson: JSON | undefined;
  try {
    responseBodyJson = JSON.parse(responseBodyString as string);
  } catch (err) {
    // do nothing
  }
  console.error(responseBodyJson || responseBodyString);
  const message = responseBodyJson
    ? (responseBodyJson as unknown as ErrorResponseBody)?.error?.message
    : responseBodyString;
  throw new Error(message);
}
