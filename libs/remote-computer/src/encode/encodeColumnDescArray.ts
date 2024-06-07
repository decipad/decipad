import type { SubjectEncoder } from '../types/types';
import { encodeColumnDesc } from './encodeColumnDesc';

export const encodeColumnDescArray: SubjectEncoder<'getAllColumns$'> = async (
  columnDescs,
  store,
  subscriptionId
) => ({
  subscriptionId,
  columnDescs: await Promise.all(
    columnDescs.map((columnDesc) => encodeColumnDesc(columnDesc, store))
  ),
});
