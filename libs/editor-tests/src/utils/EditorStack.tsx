import { Computer } from '@decipad/computer';
import { Editor } from '@decipad/editor';
import { TeleportEditor } from '@decipad/editor-components';
import { MyEditor } from '@decipad/editor-types';
import {
  ComputerContextProvider,
  EditorPasteInteractionMenuProvider,
  EditorUserInteractionsProvider,
} from '@decipad/react-contexts';
import { SessionProvider } from 'next-auth/react';
import { FC } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { BehaviorSubject } from 'rxjs';

interface EditorStackProps {
  notebookId: string;
  workspaceId?: string;
  editor: MyEditor;
  computer: Computer;
}

export const EditorStack: FC<EditorStackProps> = ({
  notebookId,
  workspaceId,
  editor,
  computer,
}) => {
  const remoteSaved = new BehaviorSubject<boolean>(false);
  return (
    <SessionProvider
      session={{
        user: {},
        expires: new Date(Date.now() + 100000000).toISOString(),
      }}
    >
      <DndProvider backend={HTML5Backend}>
        <EditorUserInteractionsProvider>
          <EditorPasteInteractionMenuProvider>
            <ComputerContextProvider computer={computer}>
              <TeleportEditor editor={editor}>
                <Editor
                  notebookId={notebookId}
                  workspaceId={workspaceId}
                  editor={editor}
                  loaded
                  readOnly={false}
                  isSavedRemotely={remoteSaved}
                ></Editor>
              </TeleportEditor>
            </ComputerContextProvider>
          </EditorPasteInteractionMenuProvider>
        </EditorUserInteractionsProvider>
      </DndProvider>
    </SessionProvider>
  );
};
