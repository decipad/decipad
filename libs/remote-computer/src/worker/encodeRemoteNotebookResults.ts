// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import { NotebookResults } from '@decipad/computer-interfaces';
import { encodingToBuffer } from '@decipad/client-cache';
import { encodeFullNotebookResults } from '../encode/encodeFullNotebookResults';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const encodeRemoteNotebookResults = async (
  results: NotebookResults
): Promise<ArrayBuffer> => {
  const partiallyEncoded = await encodeFullNotebookResults(results);
  const encode = encodingToBuffer({
    rootValueKeys: ['blockResults'],
  });
  const dataView = new SuperArrayBuffer();
  const offset = await encode(partiallyEncoded, dataView, dataView, 0);
  return dataView.seal(offset);
};
