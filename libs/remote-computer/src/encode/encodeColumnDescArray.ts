import type { SubjectEncoder } from '../types';
import { encodeColumnDesc } from './encodeColumnDesc';

export const encodeColumnDescArray: SubjectEncoder<'getAllColumns$'> = (
  columnDescs,
  store,
  subjectId
) => {
  return Promise.all(
    columnDescs.map((columnDesc) =>
      encodeColumnDesc(colunmDesc, store, subjectId)
    )
  );
};
