import { EditorController } from '@decipad/editor-types';
import { ComponentProps, FC, useState } from 'react';
import { Editor } from './Editor.component';
import { InitialSelection } from 'libs/notebook/src/InitialSelection';

type TabEditorComponentProps = Omit<ComponentProps<typeof Editor>, 'editor'> & {
  controller: EditorController;
};

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  controller,
  readOnly,
  notebookId,
  workspaceId,
  loaded,
}) => {
  const [myTab, setMyTab] = useState(0);

  const subEditor = controller.SubEditors[myTab];

  if (!subEditor) {
    <>Loading...</>;
  }

  return (
    <>
      <Editor
        key={subEditor.id}
        notebookId={notebookId}
        workspaceId={workspaceId}
        readOnly={readOnly}
        loaded={loaded}
        editor={subEditor}
        tabIndex={myTab}
      >
        <InitialSelection
          loaded={true}
          editor={subEditor}
          notebookId={controller.NotebookId}
        />
      </Editor>
      <div
        css={{
          position: 'fixed',
          bottom: 200,
          left: 200,
          zIndex: 9999,
          backgroundColor: 'aquamarine',
          color: 'black',
        }}
      >
        {controller.SubEditors.map((e, i) => (
          <div key={e.id} onClick={() => setMyTab(i)}>
            {e.id}
          </div>
        ))}
        <div onClick={() => controller.CreateTab()}>Create Tab</div>
      </div>
    </>
  );
};
