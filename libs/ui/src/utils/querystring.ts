import { TColorStatus } from '../atoms/ColorStatus/ColorStatus';

export interface NotebookQS {
  archived: boolean;
  status: TColorStatus[]; // select multiple
  visibility: ('public' | 'private')[]; // select one
  query: string;
}

export const initialQS = {
  query: '', // everything
  archived: false,
  visibility: [], // empty means all
  status: [], // empty means all
};

type QSKey = keyof typeof initialQS;

export const AvailableQS: QSKey[] = Object.keys(initialQS) as QSKey[];

export const keyQS = 'filters';
