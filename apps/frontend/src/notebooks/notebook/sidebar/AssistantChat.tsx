import { FC } from 'react';
import { EditorAssistantChat } from '@decipad/editor-ai-assistant';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookStateAndActions } from '../hooks';
import { SidebarComponentProps } from './types';
import { useSyncResourceUsage } from '../../../hooks';

const AssistantChat: FC<SidebarComponentProps> = ({
  notebookId,
  docsync,
  editor,
}) => {
  const actions = useNotebookStateAndActions({
    notebookId,
    docsync,
  });

  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  useSyncResourceUsage(meta.data?.getPadById?.workspace ?? undefined);

  return (
    <EditorAssistantChat
      notebookId={notebookId}
      workspaceId={actions.notebook?.workspace?.id ?? ''}
      editor={editor}
    />
  );
};

export default AssistantChat;
