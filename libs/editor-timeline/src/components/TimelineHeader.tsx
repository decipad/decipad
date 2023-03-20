import { PlateComponent, ELEMENT_TIMELINE_TH } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { DataViewColumnHeader as UIDataViewColumnHeader } from '@decipad/ui';
import { Path } from 'slate';
import { isCellAlignRight } from '@decipad/editor-table';

export const TimelineHeader: PlateComponent<{ overridePath?: Path }> = ({
  attributes,
  children,
  element,
  overridePath,
}) => {
  assertElementType(element, ELEMENT_TIMELINE_TH);

  return (
    <UIDataViewColumnHeader
      name={columnName}
      type={element.cellType}
      attributes={attributes}
      selectedAggregation={element.aggregation}
      availableAggregations={availableAggregations}
      onAggregationChange={onAggregationChange as (agg?: string) => void}
      availableRoundings={roundings}
      onRoundingChange={onRoundingChange}
      selectedRounding={element.rounding}
      onDeleteColumn={handleColumnDelete}
      connectDragSource={connectDragSource}
      connectDragPreview={connectDragPreview}
      connectDropTarget={connectDropTarget}
      hoverDirection={hoverDirection}
      isOverCurrent={isOverCurrent}
      alignRight={isCellAlignRight(element.cellType)}
      ref={columnHeaderRef}
      rotate={dataView?.rotate ?? false}
    >
      {children}
    </UIDataViewColumnHeader>
  );
};
