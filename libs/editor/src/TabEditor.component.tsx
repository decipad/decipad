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

  const subEditor = controller.SubEditors[0];
  console.log(subEditor);
  if (!subEditor) {
    throw new Error('where is the sub editor? 👀');
  }

  return (
    <>
      <Editor
        notebookId={controller.NotebookId}
        readOnly={false}
        loaded={true}
        editor={subEditor}
      />
      <div
        css={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          width: '200px',
          height: '50px',
          backgroundColor: 'aquamarine',
          color: 'black',
        }}
      >
        hello
      </div>
    </>
  );
};

export const createTabPlugin = createTabPluginFactory({
  key: ELEMENT_EDITOR,
  isVoid: true,
});
