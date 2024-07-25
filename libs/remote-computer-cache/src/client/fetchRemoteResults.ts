import { fetch } from '@decipad/fetch';
import { type NotebookResults } from '@decipad/computer-interfaces';

export const fetchRawRemoteResults = async (
  notebookId: string
): Promise<ArrayBuffer> => {
  const fetchResult = await fetch(
    `/api/pads/${encodeURIComponent(notebookId)}/computer-cache`
  );
  if (!fetchResult.ok) {
    throw new Error(
      `Failed to fetch remote cache for notebook ${notebookId}: ${fetchResult.statusText}`
    );
  }

  return fetchResult.arrayBuffer();
};

export const parseRawRemoteResults = async (
  rawResults: ArrayBuffer
): Promise<NotebookResults> => {};
