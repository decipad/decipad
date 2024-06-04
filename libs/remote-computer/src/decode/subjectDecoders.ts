import type { SubjectDecoders } from '../types';
import { decodeNotebookResults } from './decodeNotebookResults';

export const subjectDecoders: Partial<SubjectDecoders> = {
  results$: decodeNotebookResults,
};
