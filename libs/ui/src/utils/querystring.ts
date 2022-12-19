/* eslint-disable */
/* eslint-disable no-return-assign */
/* eslint-disable no-param-reassign */
// @ts-nocheck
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

type QSKey = 'query' | 'archived' | 'visibility' | 'status';

export const availableQS: QSKey[] = Object.keys(initialQS) as QSKey[];

export const keyQS = 'filters';

function getDifference<T>(a: T, b: T) {
  return Object.entries(a).reduce(
    (ac, [k, v]) =>
      b[k] && b[k] !== v && b[k].length !== 0 ? ((ac[k] = b[k]), ac) : ac,
    {}
  );
}

export const fromQS = (srch: string, startingObj: NotebookQS) => {
  const tokens = srch.split(' ');
  const queryParams = tokens.reduce((previous, current) => {
    if (current.indexOf(':') !== -1) {
      const [key, value] = current.split(':');
      if (availableQS.includes(key as QSKey)) {
        let prev = previous[key as QSKey];
        if (Array.isArray(prev)) {
          if (prev.indexOf(',') !== -1) {
            prev = value.split(',');
          } else {
            prev.push(value);
          }
        } else {
          prev = value;
        }
      }
    } else {
      // fixme: should support not `-` startsWith('-')
      previous.query = current;
    }
    return previous;
  }, startingObj); // fixme: this looks pretty bad
  return queryParams;
};

export const toQS = (notebookQS: NotebookQS) => {
  const delta = getDifference(initialQS, notebookQS);
  const qsbuilder = [];
  for (const [key, value] of Object.entries(delta)) {
    if (Array.isArray(value)) {
      qsbuilder.push(`${key}:${value.join(',')}`);
    } else if (key === 'query') {
      qsbuilder.push(value);
    } else {
      qsbuilder.push(`${key}:${value}`);
    }
  }
  return qsbuilder.join(' ');
};
