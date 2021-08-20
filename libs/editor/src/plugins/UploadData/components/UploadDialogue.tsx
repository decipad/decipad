import { FC } from 'react';
import { UploadState } from '../useUploadDataPlugin';

export function UploadDialogue({
  uploadState,
}: {
  uploadState: UploadState;
}): ReturnType<FC> {
  return <div>{JSON.stringify(uploadState)}</div>;
}
