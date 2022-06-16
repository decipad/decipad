import { DragEvent, FC, useCallback } from 'react';
import { templates } from '@decipad/ui';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { useTEditorRef } from '@decipad/editor-types';
import { setSlateFragment } from '@decipad/editor-utils';
import { useSmartColumn } from '../../hooks';
import { SmartProps } from '../PowerTableDataLayout';
import { DRAG_SMART_CELL_AGGREGATION } from '../../types';

export const SmartCell: FC<SmartProps> = ({
  column,
  aggregationType,
  aggregationExpression,
  rowSpan,
  colSpan,
  onHover,
  hover,
}: SmartProps) => {
  const { columnAggregation } = useSmartColumn(column, aggregationType);
  const readOnly = useIsEditorReadOnly();
  const editor = useTEditorRef();
  const onDragStartExpression = useCallback(
    (e: DragEvent) => {
      if (editor) {
        editor.dragging = DRAG_SMART_CELL_AGGREGATION;
        setSlateFragment(e.dataTransfer, [aggregationExpression]);
        editor.setFragmentData(e.dataTransfer, 'drag');
      }
    },
    [aggregationExpression, editor]
  );

  return (
    <templates.SmartCell
      aggregationType={aggregationType}
      aggregation={columnAggregation}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onHover={onHover}
      hover={hover}
      draggable={!readOnly}
      onDragStartExpression={onDragStartExpression}
    ></templates.SmartCell>
  );
};
