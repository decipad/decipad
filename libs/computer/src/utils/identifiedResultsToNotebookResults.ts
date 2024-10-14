import {
  IdentifiedResult,
  NotebookResults,
} from '@decipad/computer-interfaces';

export const identifiedResultsToNotebookResults = (
  results: IdentifiedResult[]
): NotebookResults => {
  return {
    blockResults: Object.fromEntries(results.map((r) => [r.id, r])),
  };
};
