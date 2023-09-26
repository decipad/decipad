import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import {
  BlockElement,
  ELEMENT_TABLE,
  ELEMENT_TABLE_COLUMN_FORMULA,
} from '@decipad/editor-types';
import {
  getBlockAbove,
  ELEMENT_TD,
  withoutNormalizing,
} from '@udecode/plate';
import { getSelectedCells } from '../utils/getSelectedCells';
import { setCellText } from '../utils';

export const createClearCellPlugin =
  createOnKeyDownPluginFactory({
    name: 'CREATE_CLEAR_CELL_PLUGIN',
    plugin: (editor) => (event) => {
      if (event.code === 'Delete' || event.code === 'Backspace') {
        const isInsideTable = getBlockAbove<BlockElement>(editor, {
          match: { type: ELEMENT_TABLE },
        });

        const isInsideTableColumnFormula = getBlockAbove<BlockElement>(editor, {
          match: { type: ELEMENT_TABLE_COLUMN_FORMULA },
        });

        if (
          !editor.selection ||
          isInsideTableColumnFormula ||
          !isInsideTable
        ) {
          return false;
        }

        const selectedCells = getSelectedCells(editor);
        let deletedAny = false;

        withoutNormalizing(editor, () => {
          selectedCells.forEach(([cell, path]) => {
            if (cell.type !== ELEMENT_TD) return;
            setCellText(editor, path, '');
            deletedAny = true;
          });
        });

        if (deletedAny) {
          event.stopPropagation();
          event.preventDefault();
          return true;
        }
      }

      return false;
    },
  });
