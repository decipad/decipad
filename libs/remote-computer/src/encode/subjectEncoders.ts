import { identity } from '@decipad/utils';
import { encodeNotebookResults } from './encodeNotebookResults';

export const subjectEncoders: SubjectEncoders = {
  results$: encodeNotebookResults,
  blocksInUse$: identity,
  explainDimensions$: identity,
};
