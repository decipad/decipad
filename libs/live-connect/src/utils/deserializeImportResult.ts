import { ImportResult } from '@decipad/import';
import { fromNumber } from '@decipad/number';
import { OneResult } from 'libs/language/src/result';

const deserializeResult = (
  result: ImportResult['result']
): ImportResult['result'] => {
  const { type, value } = result;
  let replaceValue: typeof value | undefined;
  switch (type.kind) {
    case 'number':
      replaceValue = fromNumber(value);
      break;
    case 'column':
      if (type.cellType.kind === 'number') {
        replaceValue = (value as OneResult[]).map(fromNumber);
      }
  }
  if (replaceValue != null && replaceValue !== value) {
    return { type, value: replaceValue };
  }
  return result;
};

export const deserializeImportResult = (
  importResult: ImportResult
): ImportResult => {
  return {
    ...importResult,
    result: deserializeResult(importResult.result),
  };
};
