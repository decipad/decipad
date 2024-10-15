/* eslint-disable @typescript-eslint/no-explicit-any */
import { Computer } from '@decipad/computer-interfaces';
import { SerializedType } from '@decipad/language-interfaces';
import DeciNumber, { safeNumberForPrecision } from '@decipad/number';

export const getVariablesFromComputer = (
  computer: Computer
): Record<string, [SerializedType, boolean | string | number | Date]> => {
  const notebookResults = computer.results$.get();
  const resultMap: Record<
    string,
    [SerializedType, boolean | string | number | Date]
  > = {};

  for (const res of Object.values(notebookResults.blockResults)) {
    if (res.type === 'identified-error') {
      continue;
    }

    const varName = computer.getSymbolDefinedInBlock(res.id);
    if (varName == null) {
      continue;
    }

    switch (res.result.type.kind) {
      case 'string':
      case 'boolean': {
        resultMap[varName] = [
          res.result.type,
          res.result.value?.valueOf() as string | boolean,
        ];
        break;
      }
      case 'number': {
        const [, valOf] = safeNumberForPrecision(
          res.result.value as DeciNumber
        );
        resultMap[varName] = [res.result.type, valOf];
        break;
      }
      case 'date': {
        if (typeof res.result.value !== 'bigint') {
          break;
        }
        const date = new Date(Number(res.result.value));
        resultMap[varName] = [res.result.type, date];
      }
    }
  }

  return resultMap;
};

