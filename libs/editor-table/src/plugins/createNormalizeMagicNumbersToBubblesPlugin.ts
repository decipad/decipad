import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { MARK_MAGICNUMBER, MyEditor, MyNodeEntry } from '@decipad/editor-types';
import { isElement } from '@udecode/plate';
import { normalizeTable } from '../utils/normalizeTable';

export const normalizeMagicNumbersToBubbles =
  (editor: MyEditor) =>
  (entry: MyNodeEntry): boolean => {
    const [node, path] = entry;
    if (!isElement(node) || node.type !== MARK_MAGICNUMBER) {
      return false;
    }
    if (node.type === ELEMENT_TABLE_INPUT) {
      normalizeTableInput(editor, [node, path]);
      return true;
    }
    if (node.type === ELEMENT_TABLE) {
      return normalizeTable(editor, [node, path]);
    }
    return false;
  };

export const createNormalizeTablesPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TABLES_PLUGIN',
  plugin: normalizeTables,
});
