import { MyEditor } from '@decipad/editor-types';
import React from 'react';
import { setSlateFragment } from '@decipad/editor-utils';
import { CodeResultProps, DragCellData } from '../../../ui/src/types/index';

export const DRAG_TABLE_CELL = 'table-cell';

export const onDragStartCell =
  (editor: MyEditor): CodeResultProps<'table'>['onDragStartCell'] =>
  (data: DragCellData) =>
  (e: React.DragEvent) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_TABLE_CELL;

    setSlateFragment(e.dataTransfer, [data]);

    editor.setFragmentData(e.dataTransfer, 'drag');
  };
