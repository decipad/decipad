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

export const availableQS = Object.keys(initialQS);

export const keyQS = 'filters';

const getDifference = (a, b) =>
  Object.entries(a).reduce(
    (ac, [k, v]) =>
      b[k] && b[k] !== v && b[k].length !== 0 ? ((ac[k] = b[k]), ac) : ac,
    {}
  );

export const fromQS = (srch: string, startingObj) => {
  const tokens = srch.split(' ');
  const queryParams = tokens.reduce((previous, current) => {
    if (current.indexOf(':') !== -1) {
      const [key, value] = current.split(':');
      if (availableQS.includes(key)) {
        if (Array.isArray(previous[key])) {
          if (previous[key].indexOf(',') !== -1) {
            previous[key] = value.split(',');
          } else {
            previous[key].push(value);
          }
        } else {
          previous[key] = value;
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

export const toQS = (notebookQS) => {
  const delta = getDifference(initialQS, notebookQS);
  let qsbuilder = [];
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
