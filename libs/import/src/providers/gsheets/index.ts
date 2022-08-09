import { Result } from '@decipad/computer';
import { toTable } from './toTable';
import { Sheet } from './types';

const errorResult = (err: string): Result.Result => {
  return {
    type: {
      kind: 'type-error',
      errorCause: {
        errType: 'free-form',
        message: err,
      },
    },
    value: Result.UnknownValue.getData(),
  };
};

const handleGsheetsResponse = async (
  resp: Response
): Promise<Result.Result<'table'>> => {
  const body = (await resp.json()) as unknown as Sheet;
  return toTable(body);
};

const importGsheets = async (url: URL): Promise<Result.Result> => {
  let resp: Response | undefined;
  try {
    resp = await fetch(url, {
      headers: { 'content-type': 'application/json' },
    });
  } catch (err) {
    return errorResult((err as Error).message);
  }
  if (!resp.ok) {
    return errorResult(resp.statusText);
  }
  return handleGsheetsResponse(resp) as Promise<Result.Result>;
};

export const gsheets = {
  name: 'gsheets',
  matchUrl: (url: URL): boolean => url.hostname === 'docs.google.com',
  import: importGsheets,
};
