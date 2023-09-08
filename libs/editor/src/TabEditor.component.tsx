/* eslint-disable prefer-destructuring */
import {
  MyEditor,
  MyPlatePlugin,
  TabEditor,
  createTPlateEditor,
} from '@decipad/editor-types';
import { notebooks } from '@decipad/routing';
import { FC, useMemo, createContext, useContext } from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Editor } from './Editor.component';

interface TabEditorComponentProps {
  editor: TabEditor;
  readOnly: boolean;
}

/**
 * We should initialize all tab editors first of all.
 * and then render them instead of doing this here.
 */

export const TabEditorComponent: FC<TabEditorComponentProps> = ({
  editor,
  readOnly,
}) => {
  const { tab } = useRouteParams(notebooks({}).notebook);

  const plugins = useSubeditorPlugins();

  // TODO: Re-add title (initial-notebook)
  const subEditors: Array<MyEditor> = useMemo(
    () =>
      editor.children.slice(0).map((_t, i) => {
        const subEditor = createTPlateEditor({
          id: `${editor.id}-${i}`,
          plugins,
          disableCorePlugins: { history: true },
        });

        const apply = subEditor.apply;

        subEditor.apply = (event) => {
          editor.SubEditorChanges.next([i, event]);
          apply(event);
        };

        return subEditor;
      }),
    [editor.SubEditorChanges, editor.children, editor.id, plugins]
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

export const SubEditorPluginsContext = createContext<
  Array<MyPlatePlugin> | undefined
>(undefined);

const useSubeditorPlugins = () => useContext(SubEditorPluginsContext);
