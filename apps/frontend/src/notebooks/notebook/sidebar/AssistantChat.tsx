import type { FC } from 'react';
import { EditorAssistantChat } from '@decipad/editor-ai-assistant';
import { useNotebookStateAndActions } from '../hooks';
import type { SidebarComponentProps } from './types';
import { useActiveEditor } from '@decipad/editor-hooks';

const AssistantChat: FC<SidebarComponentProps> = ({ notebookId }) => {
  const actions = useNotebookStateAndActions();
  const editor = useActiveEditor();

  if (editor == null) {
    return null;
  }

  return (
    <EditorAssistantChat
      notebookId={notebookId}
      workspaceId={actions.notebook?.workspace?.id ?? ''}
      editor={editor}
    />
  );
};

export default AssistantChat;
