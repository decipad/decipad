import { useContext, useMemo } from 'react';
import {
  MyEditor,
  TableCellElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { useDragNode } from '@udecode/plate-ui-dnd';
import { getEmptyImage } from '@decipad/editor-utils';
import { DRAG_ITEM_COLUMN, TableDndContext } from '../contexts/TableDndContext';

export const useDragColumn = (
  editor: MyEditor,
  element: TableHeaderElement | TableCellElement
) => {
  const tableDnd = useContext(TableDndContext);

  const [{ isDragging }, dragSource, dragPreview] = useDragNode(editor, {
    id: element.id,
    type: DRAG_ITEM_COLUMN,
    end: tableDnd.onCellDragEnd,
  });

  dragPreview(getEmptyImage(), { captureDraggingState: true });

  return useMemo(
    () => ({ isDragging, dragSource, dragPreview }),
    [isDragging, dragSource, dragPreview]
  );
};
