import { identity } from '@decipad/utils';
import { encodeNotebookResults } from './encodeNotebookResults';
import type { SubjectEncoders } from '../types';
import { encodeColumnDescArray } from './encodeColumnDescArray';

export const subjectEncoders: Partial<SubjectEncoders> = {
  results$: encodeNotebookResults,
  blocksInUse$: identity,
  explainDimensions$: identity,
  getAllColumns$: encodeColumnDescArray,
};
