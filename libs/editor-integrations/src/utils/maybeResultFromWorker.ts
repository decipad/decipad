import { Result } from '@decipad/computer';
import { importFromUnknownJson } from '@decipad/import';

export function MaybeResultFromWorker(msg: string): Result.Result | undefined {
  try {
    const parsedMsg: unknown = JSON.parse(msg);
    if (parsedMsg == null) {
      return undefined;
    }

    return importFromUnknownJson(parsedMsg, {});
  } catch (e) {
    return undefined;
  }
}
