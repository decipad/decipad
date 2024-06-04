import type { SubjectDecoder } from '../types';
import { decodeColumnDesc } from './decodeColumnDesc';

export const decodeColumnDescArray: SubjectDecoder<'getAllColumns$'> = async (
  context,
  value
) =>
  Promise.all(
    value.columnDescs.map((columnDesc) => decodeColumnDesc(context, columnDesc))
  );
