import {
  useGetNotebookByIdQuery,
  useRemoveFileFromNotebookMutation,
} from '@decipad/graphql-client';
import { notebooks } from '@decipad/routing';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useCallback } from 'react';

type UseDeleteAttachment = () => { onDeleteAttachment: (_url: string) => void };

export const useDeleteAttachment: UseDeleteAttachment = () => {
  const { notebook } = useRouteParams(notebooks({}).notebook);

  const [{ data }] = useGetNotebookByIdQuery({
    variables: { id: notebook.id },
  });

  const [, removeAttachment] = useRemoveFileFromNotebookMutation();

  const onDeleteAttachment = useCallback(
    (url: string) => {
      const attachment = data?.getPadById?.attachments.find(
        (a) => a.url === url
      );

      if (attachment == null) {
        throw new Error('Cannot find attachment');
      }

      removeAttachment({ attachmentId: attachment.id });
    },
    [data?.getPadById?.attachments, removeAttachment]
  );

  return { onDeleteAttachment };
};
