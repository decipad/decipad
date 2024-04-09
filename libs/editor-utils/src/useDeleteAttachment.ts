import {
  useGetNotebookByIdQuery,
  useRemoveFileFromNotebookMutation,
} from '@decipad/graphql-client';
import { notebooks } from '@decipad/routing';
import { useRouteParams } from 'typesafe-routes/react-router';
import { useCallback, useMemo } from 'react';

type UseDeleteAttachment = (_url: string) => { onDeleteAttachment: () => void };

export const useDeleteAttachment: UseDeleteAttachment = (url) => {
  const { notebook } = useRouteParams(notebooks({}).notebook);

  const [{ data }] = useGetNotebookByIdQuery({
    variables: { id: notebook.id },
  });

  const [, removeAttachment] = useRemoveFileFromNotebookMutation();

  const attachment = useMemo(
    () => data?.getPadById?.attachments.find((a) => a.url === url),
    [data?.getPadById?.attachments, url]
  );

  const onDeleteAttachment = useCallback(() => {
    if (attachment == null) {
      throw new Error('Cannot find attachment');
    }

    removeAttachment({ attachmentId: attachment.id });
  }, [attachment, removeAttachment]);

  return { onDeleteAttachment };
};
