import { Computer } from '@decipad/computer';
import { useEditorPlugins } from '@decipad/editor-config';
import { MyEditor, TabEditor, createTPlateEditor } from '@decipad/editor-types';
import { UserInteraction } from '@decipad/react-contexts';
import { notebooks } from '@decipad/routing';
import { FC, useMemo } from 'react';
import { Subject } from 'rxjs';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Editor } from './Editor.component';

interface TabEditorComponentProps {
  editor: TabEditor;
  computer: Computer;
  readOnly: boolean;
  notebookTitle: string;
  onNotebookTitleChange: (title: string) => void;
  interactions: Subject<UserInteraction>;
}

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  editor,
  computer,
  readOnly,
  notebookTitle,
  onNotebookTitleChange,
  interactions,
}) => {
  const { tab } = useRouteParams(notebooks({}).notebook);

  const plugins = useEditorPlugins({
    notebookId: editor.id,
    computer,
    readOnly,
    notebookTitle,
    onNotebookTitleChange,
    interactions,
  });

  const subEditors: Array<MyEditor> = useMemo(
    () =>
      editor.children.slice(1).map((_t, i) =>
        createTPlateEditor({
          id: `${editor.id}-${i}`,
          plugins,
          disableCorePlugins: { history: true },
        })
      ),
    [editor.children, editor.id, plugins]
  );

  const activeTabEditor = subEditors.at(tab) ?? subEditors.at(0);

  if (!activeTabEditor) {
    console.error('big fuck up');
    return null;
  }

  return (
    <Editor
      notebookId={editor.id}
      loaded={true}
      readOnly={readOnly}
      editor={activeTabEditor}
    />
  );
};
