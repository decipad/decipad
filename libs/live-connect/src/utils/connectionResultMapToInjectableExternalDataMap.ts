import { InjectableExternalData } from '@decipad/computer';
import { getNodeString } from '@udecode/plate';
import { ConnectionResult } from '../types';
import { resultToInjectableExternalData } from './resultToInjectableExternalData';

export const connectionResultMapToInjectableExternalDataMap = (
  map: Map<string, ConnectionResult>
): Map<string, InjectableExternalData> => {
  return new Map(
    Array.from(map.entries()).map(([, result]) => [
      getNodeString(result.source.children[0]),
      resultToInjectableExternalData(result.result),
    ])
  );
};
