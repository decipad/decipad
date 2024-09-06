import { NotebookResults } from '@decipad/computer-interfaces';
import { FullSerializedNotebookResults } from '../types/serializedTypes';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { encodeString } from '@decipad/remote-computer-codec';
import { encodeFullBlockResult } from './encodeFullBlockResult';
import { SuperArrayBuffer } from '@decipad/super-buffer';

const encodeFullBlockResults = async (
  blockResults: NotebookResults['blockResults']
): Promise<ArrayBuffer[]> => {
  const dataView = new SuperArrayBuffer();
  const entries = Object.entries(blockResults);
  let offset = 0;
  dataView.setUint32(offset, entries.length);
  offset += 4;
  for (const [key, value] of entries) {
    offset = encodeString(dataView, offset, key);
    // eslint-disable-next-line no-await-in-loop
    offset = await encodeFullBlockResult(dataView, offset, value);
  }
  return dataView.seal(offset).constituents();
};

export const encodeFullNotebookResults = async (
  results: NotebookResults
): Promise<FullSerializedNotebookResults> => {
  return {
    ...results,
    blockResults: await encodeFullBlockResults(results.blockResults),
  };
};
