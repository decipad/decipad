import { NotebookResults } from '@decipad/computer-interfaces';
import { decodeFromBuffer } from '@decipad/client-cache';
import { decodeFullNotebookResults } from '../decode/decodeFullNotebookResults';
import { FullSerializedNotebookResults } from '../types/serializedTypes';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodeRemoteNotebookResults = async (
  buffer: ArrayBuffer,
  offset: number
): Promise<NotebookResults> => {
  const partiallyDecoded =
    await decodeFromBuffer<FullSerializedNotebookResults>(
      new SuperArrayBuffer([buffer]),
      offset
    );
  return decodeFullNotebookResults(partiallyDecoded);
};
