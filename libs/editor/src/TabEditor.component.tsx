/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable prefer-destructuring */
import {
  ELEMENT_EDITOR,
  MyEditor,
  MyPlatePlugin,
  TabEditor,
  createTPlateEditor,
  createTabPluginFactory,
} from '@decipad/editor-types';
import { notebooks } from '@decipad/routing';
import {
  FC,
  useMemo,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useRouteParams } from 'typesafe-routes/react-router';
import { Editor } from './Editor.component';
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
  const subEditors: Array<MyEditor> = useMemo(() => {
    return editor.children.slice(0).map((t, i) => {
      const subEditor = createTPlateEditor({
        id: `${editor.id}-${i}`,
        plugins,
        disableCorePlugins: { history: true },
      });
      subEditor.children = t.children;

      const apply = subEditor.apply;
      // const onChange = subEditor.onChange;

      // let pendingOperations: Array<TOperation> = [];

      // Collect changes, then onChange -> Emit.
      subEditor.apply = (event) => {
        if (!event.REMOTE_EVENT) {
          // pendingOperations.push(event);
          editor.SubEditorChanges.next([i, [event]]);
        }
        apply(event);
      };

      /*
      subEditor.onChange = (op) => {
        const operations = pendingOperations;
        pendingOperations = [];
        if (operations.length > 0) {
          editor.SubEditorChanges.next([i, operations]);
        }
        onChange(op);
      };
      */

      return subEditor;
    });
  }, [editor.SubEditorChanges, editor.children, editor.id, plugins]);

  // Hacky, setting a global reference to all sub editors
  // To be used by the computer stuff.
  useEffect(() => {
    SetGlobalEditors(subEditors);
  }, [subEditors]);

  // Listen to changes from main editor and apply it to the sub editors.
  useEffect(() => {
    console.log('Mounting subscription');

    const sub = editor.ParentChanges.subscribe(([t, ops]) => {
      const myTab = subEditors.at(t);
      if (!myTab) {
        console.error('another big fuck up');
        return;
      }

      console.log('Parent Changes', ops);

      const copyOp = cloneDeep(ops);
      for (const op of copyOp) {
        if (op.type === 'set_selection') continue;
        if (op.path) {
          op.path = op.path.slice(1);
        }

        if (op.newPath) {
          op.newPath = op.newPath.slice(1);
        }

        // If we didn't do this and you have 2 clients, then they would bounce the same change between each other.
        // Could be solved by proper closure arrangement, having this one be inside the other.
        op.REMOTE_EVENT = true;
        myTab.apply(op);
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [editor.ParentChanges, subEditors]);

  const [myTab, setMyTab] = useState(0);

  const myEditorsTest = useMemo(
    () =>
      subEditors.map((e, i) => (
        <Editor
          key={i}
          editor={e}
          notebookId={editor.id}
          readOnly={false}
          loaded={true}
        />
      )),
    [editor.id, subEditors]
  );

  const subEditor = myEditorsTest[myTab];
  if (!subEditor) {
    throw new Error('where is the sub editor? 👀');
  }

  return (
    <>
      {subEditor}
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
        {editor.children.map((t, i) => (
          <div key={i} onClick={() => setMyTab(i)}>
            {t.type}
          </div>
        ))}
      </div>
    </>
  );
};

export const SubEditorPluginsContext = createContext<
  Array<MyPlatePlugin> | undefined
>(undefined);

const useSubeditorPlugins = () => useContext(SubEditorPluginsContext);

export const createTabPlugin = createTabPluginFactory({
  key: ELEMENT_EDITOR,
  isVoid: true,
});
