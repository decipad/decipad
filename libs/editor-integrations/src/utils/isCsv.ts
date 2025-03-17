import { Dataset } from '@decipad/interfaces';

export const isCsv = (dataset: Dataset) =>
  dataset.type === 'attachment' || dataset.dataset.provider === 'csv';
