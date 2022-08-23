import { InjectableExternalData, Result } from '@decipad/computer';
import { resultToInjectableExternalData } from './resultToInjectableExternalData';

export const resultMapToInjectableExternalDataMap = (
  map: Map<string, Result.Result>
): Map<string, InjectableExternalData> => {
  return new Map(
    Array.from(map.entries()).map(([key, result]) => [
      key,
      resultToInjectableExternalData(result),
    ])
  );
};
