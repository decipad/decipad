import { identity } from '@decipad/utils';
import { encodeNotebookResults } from './encodeNotebookResults';
import type { SubjectEncoders } from '../types/types';
import { encodeColumnDescArray } from './encodeColumnDescArray';
import { encodeRootBlockResult } from './encodeRootBlockResult';
import { encodeAutoCompleteNames } from './encodeAutoCompleteNames';
import { encodeRootResult } from './encodeRootResult';

export const subjectEncoders: SubjectEncoders = {
  results$: encodeNotebookResults,
  results: encodeNotebookResults,
  blocksInUse$: identity,
  explainDimensions$: identity,
  getAllColumns$: encodeColumnDescArray,
  getBlockIdResult$: encodeRootBlockResult,
  getVarResult$: encodeRootBlockResult,
  getVarBlockId$: identity,
  getNamesDefined$: encodeAutoCompleteNames,
  getSymbolDefinedInBlock$: identity,
  getColumnNameDefinedInBlock$: identity,
  getSymbolOrTableDotColumn$: identity,
  getBlockIdAndColumnId$: identity,
  getSetOfNamesDefined$: identity,
  getParseableTypeInBlock$: identity,
  blockToMathML$: identity,
  expressionResultFromText$: encodeRootResult,
  blockResultFromText$: encodeRootResult,
};
