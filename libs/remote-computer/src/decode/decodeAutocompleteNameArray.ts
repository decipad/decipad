import type { SubjectDecoder } from '../types';
import { decodeAutocompleteName } from './decodeAutocompleteName';

export const decodeAutoCompleteNames: SubjectDecoder<'getNamesDefined$'> = (
  _ctx,
  value
) => value.names.map(decodeAutocompleteName);
