import { Path } from 'slate';
import { getBlockAbove } from '@udecode/plate';
import { last } from '@decipad/utils';
import {
  BlockElement,
  ELEMENT_TD,
  MyEditor,
  MyElement,
  TableCellType,
} from '@decipad/editor-types';
import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import { changeColumnType } from '../utils/changeColumnType';

const TRIGGER_KEY = '=';

export const createCellFormulaShortcutPlugin = createOnKeyDownPluginFactory({
  name: 'ARROW_CELL_FORMULA_SHORTCUT_PLUGIN',
  plugin: (editor: MyEditor) => (event) => {
    const entry = getBlockAbove<BlockElement>(editor);

    if (!entry) return false;

    const [node, path] = entry;
    const element: MyElement = node;
    const columnIndex = last(path);

    if (columnIndex == null) return false;
    if (event.key !== TRIGGER_KEY) return false;
    if (element.type !== ELEMENT_TD) return false;

    const domElement = element.children[0];
    const content = domElement.text.trim();
    if (content) return false;

    const tablePath = getTablePathFromCell(path);
    const cellType: TableCellType = { kind: 'table-formula' };

    changeColumnType(editor, tablePath, cellType, columnIndex);

    return false;
  },
});

const getTablePathFromCell = (path: Path): Path => {
  return path.slice(0, 1);
};
