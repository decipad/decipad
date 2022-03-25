import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { ELEMENT_TABLE, ELEMENT_TABLE_INPUT } from '@decipad/editor-types';
import { isElement } from '@udecode/plate';
import { Editor, NodeEntry } from 'slate';

const normalizeTableInput = () => {};

export const normalizeTables =
  (editor: Editor) =>
  (entry: NodeEntry): boolean => {
    const [node] = entry;
    if (
      !isElement(node) ||
      (node.type !== ELEMENT_TABLE_INPUT && node.type !== ELEMENT_TABLE)
    ) {
      return false;
    }
    if (node.type === ELEMENT_TABLE_INPUT) {
      normalizeTableInput(editor, entry);
      return true;
    }
    return false;
  };

export const createNormalizeTablesPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TABLES_PLUGIN',
  plugin: normalizeTables,
});
