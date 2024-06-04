import { identity } from '@decipad/utils';
import { encodeNotebookResults } from './encodeNotebookResults';
import type { SubjectEncoders } from '../types';
import { encodeColumnDescArray } from './encodeColumnDescArray';
import { encodeRootBlockResult } from './encodeRootBlockResult';

export const subjectEncoders: Partial<SubjectEncoders> = {
  results$: encodeNotebookResults,
  blocksInUse$: identity,
  explainDimensions$: identity,
  getAllColumns$: encodeColumnDescArray,
  getBlockIdResult$: encodeRootBlockResult,
  getVarResult$: encodeRootBlockResult,
};
