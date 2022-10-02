import { createTPluginFactory, MyEditor } from '@decipad/editor-types';
import { pluginStore } from '@decipad/editor-utils';
import { getChildren, setNodes, TDescendant } from '@udecode/plate';
import { cloneDeep } from 'lodash';
import { nanoid } from 'nanoid';
import { Node, NodeEntry } from 'slate';

const pluginKey = 'UNIQUE_ELEMENT_ID_PLUGIN';

type Store = Set<string>;
type NodeWithId = Node & { id?: string };

const scanIds = (
  editor: MyEditor,
  store: Store,
  nodes: NodeEntry<TDescendant | MyEditor>[]
) => {
  for (const entry of nodes) {
    const [node, path] = entry;
    const { id } = node as NodeWithId;
    if (id) {
      if (store.has(id)) {
        // duplicate found
        setNodes(editor, { id: nanoid() }, { at: path });
      }
      store.add(id);
    }
    scanIds(editor, store, getChildren(entry));
  }
};

export const createUniqueElementIdPlugin = createTPluginFactory({
  key: pluginKey,
  withOverrides: (editor) => {
    const store = pluginStore(editor, pluginKey, () => new Set<string>());
    // trap the first on change
    const { onChange } = editor;
    let done = false;
    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      if (!done) {
        done = true;
        scanIds(editor, store, [[editor, []]]);
      }

      onChange();
    };

    function ensureUniqueId<T extends {}>(obj: T): T & { id: string } {
      if (!(obj as unknown as { id: string }).id) {
        const copy = cloneDeep(obj) as T & { id: string };
        copy.id = nanoid();
        store.add(copy.id);
        return copy;
      }
      if (store.has((obj as unknown as { id: string }).id)) {
        const copy = cloneDeep(obj) as T & { id: string };
        copy.id = nanoid();
        store.add(copy.id);
      }

      return obj as T & { id: string };
    }

    const { apply } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.apply = (op) => {
      switch (op.type) {
        case 'insert_node': {
          const copy = ensureUniqueId(op.node);
          if (copy !== op.node) {
            return apply({ ...op, node: copy });
          }
          break;
        }
        case 'split_node': {
          return apply({
            ...op,
            properties: {
              ...op.properties,
              id: nanoid(),
            },
          });
        }
        case 'remove_node': {
          const { id } = op.node as NodeWithId;
          if (id) {
            store.delete(id);
          }
        }
      }
      apply(op);
    };

    return editor;
  },
});
