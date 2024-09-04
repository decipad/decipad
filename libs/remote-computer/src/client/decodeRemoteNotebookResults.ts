import { NotebookResults } from '@decipad/computer-interfaces';
import { decodeFromBuffer } from '@decipad/client-cache';
import { decodeFullNotebookResults } from '../decode/decodeFullNotebookResults';
import { SerializedNotebookResults } from '../types/serializedTypes';
import { SuperArrayBuffer } from '@decipad/super-buffer';

export const decodeRemoteNotebookResults = async (
  buffer: DataView,
  offset: number
): Promise<NotebookResults> => {
  const partiallyDecoded = await decodeFromBuffer<SerializedNotebookResults>(
    new SuperArrayBuffer([buffer.buffer]),
    offset
  );
  return decodeFullNotebookResults(partiallyDecoded);
};
