import { AssistantChat } from '@decipad/ui';
import { useAssistantChat } from './hooks';
import { useAISettings } from '@decipad/react-contexts';
import { MyEditor, MyValue } from '@decipad/editor-types';
import { useCallback } from 'react';
import {
  EElementOrText,
  insertNodes,
  setSelection,
} from '@udecode/plate-common';

type EditorAssistantChatProps = {
  notebookId: string;
  workspaceId: string;
  editor: MyEditor;
};

export const EditorAssistantChat: React.FC<EditorAssistantChatProps> = ({
  notebookId,
  workspaceId,
  editor,
}) => {
  const { messages, clearChat, sendUserMessage } = useAssistantChat(
    notebookId,
    editor
  );

  const generatingChatResponse = useAISettings(
    (state) => state.generatingChatResponse
  );
  const insertNode = useCallback(
    (node: EElementOrText<MyValue> | EElementOrText<MyValue>[]) => {
      console.log('insert node being called');
      const path = editor.selection?.anchor.path[0] || 1;
      insertNodes(editor, node, {
        at: [path],
      });
      const anchor = { offset: 0, path: [path, 0] };
      setTimeout(() => setSelection(editor, { anchor, focus: anchor }), 0);
    },
    []
  );

  return (
    <AssistantChat
      notebookId={notebookId}
      workspaceId={workspaceId}
      messages={messages}
      sendMessage={sendUserMessage}
      clearChat={clearChat}
      isGenerating={generatingChatResponse}
      insertNode={insertNode}
    />
  );
};
