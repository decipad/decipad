import { FC, useMemo } from 'react';
import { templates } from '@decipad/ui';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { useTEditorRef } from '@decipad/editor-types';
import { onDragExpression } from '@decipad/editor-utils';
import { useSmartColumn } from '../../hooks';
import { SmartProps } from '../PowerTableDataLayout';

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
  const onDragStartExpression = useMemo(
    () => onDragExpression(editor, aggregationExpression),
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
