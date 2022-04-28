import { MutableRefObject, useState } from 'react';
import { getEmptyImage } from 'react-dnd-html5-backend';
import { useEditorRef } from '@udecode/plate';
import { ConnectDragSource } from 'react-dnd';
import { useDragColumn } from './useDragColumn';
import { useDropColumn } from './useDropColumn';
import { ColumnDndDirection } from '../types';

export interface UseDragAndDropProps {
  id: string;
  thRef: MutableRefObject<HTMLTableCellElement | null>;
  removePreview?: boolean;
}

export interface UseDragAndDropColumnReturn {
  isDragging?: boolean;
  dropLine: ColumnDndDirection;
  dragRef: ConnectDragSource;
}

export const useDragAndDropColumn = ({
  id,
  thRef,
}: UseDragAndDropProps): UseDragAndDropColumnReturn => {
  const editor = useEditorRef();

  const [dropLine, setDropLine] = useState<ColumnDndDirection>(undefined);

  const [{ isDragging }, dragRef, preview] = useDragColumn(editor, id);
  console.log('isDragging:', isDragging);
  const [{ isOver }, drop] = useDropColumn(editor, {
    id,
    thRef,
    dropLine,
    setDropLine,
  });

  preview(drop(thRef));

  if (!isOver && dropLine) {
    setDropLine(undefined);
  }

  return {
    isDragging,
    dropLine,
    dragRef,
  };
};
