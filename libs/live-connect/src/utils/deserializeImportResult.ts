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
      break;
    case 'table':
      replaceValue = type.columnTypes.map((colType, colIndex) => {
        const colValue = (value as OneResult[][])[colIndex];
        if (colType.kind === 'number' && colValue) {
          return colValue.map(fromNumber);
        }
        return colValue;
      });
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
