import { Result } from '@decipad/computer';
import { importFromArrow } from './importFromArrow';
import { importFromCsv } from './importFromCsv';
import { importFromUnknownJson } from './importFromUnknownJson';

const importFromUnknownResponse = async (
  resp: Response
): Promise<Result.Result> => {
  const contentType = resp.headers.get('content-type');
  if (contentType?.startsWith('application/json')) {
    return importFromUnknownJson(await resp.json());
  }
  if (contentType?.startsWith('text/csv')) {
    return importFromCsv(resp);
  }
  if (contentType?.startsWith('application/vnd.apache.arrow')) {
    return importFromArrow(resp);
  }

  return {
    type: {
      kind: 'string',
    },
    value: await resp.text(),
  };
};

const importFromUnknownUrl = async (url: URL): Promise<Result.Result> => {
  const resp = await fetch(url);
  return importFromUnknownResponse(resp);
};

export const importFromUnknown = (
  source: URL | Response
): Promise<Result.Result> => {
  if (source instanceof URL) {
    return importFromUnknownUrl(source);
  }
  return importFromUnknownResponse(source as Response);
};
