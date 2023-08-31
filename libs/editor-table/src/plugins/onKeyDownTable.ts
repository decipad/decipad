import {
  ELEMENT_TABLE_COLUMN_FORMULA,
  MyKeyboardHandler,
} from '@decipad/editor-types';
import isHotkey from 'is-hotkey';
import { findNode, moveSelection } from '@udecode/plate-common';
import { Path } from 'slate';
import { addColumn } from '../hooks/index';
import { onKeyDownTable as onKeyDownTablePlate } from '@udecode/plate-table';

export const onKeyDownTable: MyKeyboardHandler =
  (editor, plugin) => (event) => {
    onKeyDownTablePlate(editor, plugin)(event);

    if (isHotkey('shift+enter', event)) {
      const entry = findNode(editor, {
        match: { type: ELEMENT_TABLE_COLUMN_FORMULA },
      });

      if (entry) {
        event.preventDefault();
        event.stopPropagation();

        const [, path] = entry;

        addColumn(editor, {
          tablePath: Path.parent(Path.parent(path)),
          cellType: { kind: 'table-formula' },
        });
        moveSelection(editor);
      }
    }
  };
