/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable prefer-destructuring */
import {
  ELEMENT_EDITOR,
  MyEditor,
  MyPlatePlugin,
  PlateComponent,
  TabEditor,
  TabEditorValue,
  createTPlateEditor,
  createTPluginFactory,
  createTabPluginFactory,
} from '@decipad/editor-types';
import { notebooks } from '@decipad/routing';
import { FC, useMemo, createContext, useContext, useEffect } from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Editor } from './Editor.component';
import { Plate, TOperation } from '@udecode/plate';
import cloneDeep from 'lodash.clonedeep';
import { SetGlobalEditors } from 'libs/editor-plugins/src/plugins/UpdateComputer/withUpdateComputerOverride';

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
      editor.children.slice(0).map((t, i) => {
        const subEditor = createTPlateEditor({
          id: `${editor.id}-${i}`,
          plugins,
          disableCorePlugins: { history: true },
        });
        subEditor.children = t.children;

        const apply = subEditor.apply;
        const onChange = subEditor.onChange;

        let pendingOperations: Array<TOperation> = [];

        // Collect changes, then onChange -> Emit.
        subEditor.apply = (event) => {
          pendingOperations.push(event);
          apply(event);
        };

        subEditor.onChange = (op) => {
          const operations = pendingOperations;
          pendingOperations = [];
          editor.SubEditorChanges.next([i, operations]);
          onChange(op);
        };

        return subEditor;
      }),
    [editor.SubEditorChanges, editor.children, editor.id, plugins]
  );

  useEffect(() => {
    SetGlobalEditors(subEditors);
  }, [subEditors]);

  useEffect(() => {
    const apply = editor.apply;
    editor.apply = (op) => {
      if (op.path?.length > 1) {
        editor.ParentChanges.next([op.path[0], [op]]);
      }
      apply(op);
    };

    return () => {
      editor.apply = apply;
    };
  }, [editor]);

  useEffect(() => {
    const sub = editor.ParentChanges.subscribe(([t, ops]) => {
      const myTab = subEditors.at(t);
      if (!myTab) {
        console.error('another big fuck up');
        return;
      }

      const copyOp = cloneDeep(ops);
      for (const op of copyOp) {
        if (op.path) {
          op.path = op.path.slice(1);
        }

        if (op.newPath) {
          op.newPath = op.newPath.slice(1);
        }

        if (op.type === 'set_selection') {
          if (op.properties?.anchor?.path) {
            op.properties.anchor.path = op.properties.anchor.path.slice(1);
          }

          if (op.properties?.focus?.path) {
            op.properties.focus.path = op.properties.focus.path.slice(1);
          }
        }

        myTab.apply(op);
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [editor.ParentChanges, subEditors]);

  console.log(editor);

  return (
    <SubEditorsContext.Provider value={subEditors}>
      <Plate<TabEditorValue>
        editor={editor}
        disableCorePlugins={{ history: true }}
      />
    </SubEditorsContext.Provider>
  );
};

export const SubEditorPluginsContext = createContext<
  Array<MyPlatePlugin> | undefined
>(undefined);

export const SubEditorsContext = createContext<Array<MyEditor>>([]);
const useSubEditorsContext = () => useContext(SubEditorsContext);

const useSubeditorPlugins = () => useContext(SubEditorPluginsContext);

export const Tab = ({ attributes, element, children }) => {
  console.log('rendering a tab');

  const editors = useSubEditorsContext();
  const currentEditor = editors.find((i) => i.id === element.id);

  if (!currentEditor) {
    throw new Error('Could not find editor');
  }

  // TODO: Logic to hide non used tabs.

  return (
    <div {...attributes}>
      <Editor
        notebookId={currentEditor.id.split('-')[0]}
        loaded={true}
        readOnly={false}
        editor={currentEditor}
      />
      {children}
    </div>
  );
};

export const createTabPlugin = createTabPluginFactory({
  key: ELEMENT_EDITOR,
  isVoid: true,
  component: Tab,
});
