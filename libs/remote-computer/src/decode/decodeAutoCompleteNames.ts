import type { SubjectDecoder } from '../types';
import { decodeAutocompleteName } from './decodeAutocompleteName';

export const zdef: SubjectDecoder<'getNamesDefined$'> = (_ctx, value) =>
  value.names.map(decodeAutocompleteName);
