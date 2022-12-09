import { TColorStatus } from '../atoms/ColorStatus/ColorStatus';

export interface NotebookQS {
  archived: boolean;
  status: TColorStatus[]; // select multiple
  published: ('Public' | 'Private')[]; // select multiple
}

export const initialQS = {
  archived: false,
  published: [], // empty means all
  status: [], // empty means all
};

export const keyQS = 'filters';
