import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_TABLE,
  ELEMENT_TABLE_INPUT,
  TableElement,
  TableInputElement,
} from '@decipad/editor-types';
import {
  deleteText,
  insertNodes,
  isElement,
  TEditor,
  TNodeEntry,
  Value,
} from '@udecode/plate';
import { NodeEntry } from 'slate';
import { tableFromLegacyTableInputElement } from '../utils/tableFromLegacyTableInputElement';
import { normalizeTable } from '../utils/normalizeTable';

const normalizeTableInput = (
  editor: TEditor<Value>,
  entry: TNodeEntry<TableInputElement>
) => {
  const [element, path] = entry;
  const table = tableFromLegacyTableInputElement(element);
  deleteText(editor, { at: path });
  insertNodes(editor, table, { at: path });
};

export const normalizeTables =
  (editor: TEditor<Value>) =>
  (entry: NodeEntry): boolean => {
    const [node] = entry;
    if (
      !isElement(node) ||
      (node.type !== ELEMENT_TABLE_INPUT && node.type !== ELEMENT_TABLE)
    ) {
      return false;
    }
    if (node.type === ELEMENT_TABLE_INPUT) {
      normalizeTableInput(editor, entry as TNodeEntry<TableInputElement>);
      return true;
    }
    if (node.type === ELEMENT_TABLE) {
      return normalizeTable(editor, entry as TNodeEntry<TableElement>);
    }
    return false;
  };

export const createNormalizeTablesPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TABLES_PLUGIN',
  plugin: normalizeTables,
});
