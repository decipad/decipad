import { SerializedTypeKind } from '..';
import { IdentifiedResult } from '../types';

const nonCacheableTypes = new Set<SerializedTypeKind>(['solution']);
export const shouldCacheResult = (result: IdentifiedResult): boolean =>
  !nonCacheableTypes.has(result.result.type.kind);
