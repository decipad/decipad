import type { SubjectDecoder, SubjectDecoders } from '../types';
import { decodeNotebookResults } from './decodeNotebookResults';
import { decodeColumnDescArray } from './decodeColumnDescArray';
import { decodeRootBlockResult } from './decodeRootBlockResult';

const noopDecoder: SubjectDecoder<'blocksInUse$' | 'explainDimensions$'> = (
  _context,
  value
) => value;

export const subjectDecoders: Partial<SubjectDecoders> = {
  results$: decodeNotebookResults,
  blocksInUse$: noopDecoder,
  explainDimensions$: noopDecoder,
  getAllColumns$: decodeColumnDescArray,
  getBlockIdResult$: decodeRootBlockResult,
  getVarResult$: decodeRootBlockResult,
};
