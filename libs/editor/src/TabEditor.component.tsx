/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable prefer-destructuring */
import {
  ELEMENT_EDITOR,
  EditorController,
  createTabPluginFactory,
} from '@decipad/editor-types';
import { notebooks } from '@decipad/routing';
import { FC, useState } from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Editor } from './Editor.component';

interface TabEditorComponentProps {
  editor: EditorController;
  readOnly: boolean;
}

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  editor: controller,
  readOnly,
}) => {
  const { tab } = useRouteParams(notebooks({}).notebook);
  const [myTab, setMyTab] = useState(0);

  const subEditor = controller.SubEditors[myTab];

  if (!subEditor) {
    <>Loading...</>;
  }

  return (
    <>
      <Editor
        key={subEditor.id}
        notebookId={controller.NotebookId}
        readOnly={readOnly}
        loaded={true}
        editor={subEditor}
      />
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

export const createTabPlugin = createTabPluginFactory({
  key: ELEMENT_EDITOR,
  isVoid: true,
});
