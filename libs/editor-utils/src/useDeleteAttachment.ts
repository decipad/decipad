import { useRemoveFileFromNotebookMutation } from '@decipad/graphql-client';
import { useCallback } from 'react';

type UseDeleteAttachment = () => { onDeleteAttachment: (_url: string) => void };

export const useDeleteAttachment: UseDeleteAttachment = () => {
  const [, removeAttachment] = useRemoveFileFromNotebookMutation();

  const onDeleteAttachment = useCallback(
    (url: string) => {
      const attachmentId = url.split('/').at(-1);
      if (attachmentId == null) {
        throw new Error('Could not find attachment ID');
      }

      removeAttachment({ attachmentId });
    },
    [removeAttachment]
  );

  return { onDeleteAttachment };
};
