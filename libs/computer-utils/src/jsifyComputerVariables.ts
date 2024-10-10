/* eslint-disable @typescript-eslint/no-explicit-any */
import { Computer } from '@decipad/computer-interfaces';
import DeciNumber, { safeNumberForPrecision } from '@decipad/number';

export const getVariablesFromComputer = (
  computer: Computer
): Record<string, any> => {
  const notebookResults = computer.results$.get();
  const resultMap: Record<string, any> = {};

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
        resultMap[varName] = res.result.value?.valueOf();
        break;
      }
      case 'number': {
        const [, valOf] = safeNumberForPrecision(
          res.result.value as DeciNumber
        );
        resultMap[varName] = valOf;
        break;
      }
      case 'date': {
        if (typeof res.result.value !== 'bigint') {
          break;
        }
        const date = new Date(Number(res.result.value));
        resultMap[varName] = date;
      }
    }
  }

  return resultMap;
};
