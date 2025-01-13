import {
  ELEMENT_METRIC,
  PlateComponent,
  useMyEditorRef,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { Metric as UIMetric } from '@decipad/ui';
import { DraggableBlock } from '../block-management';
import {
  useEditorStylesContext,
  useInsideLayoutContext,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import {
  useComputer,
  useEditElement,
  useExpressionResult,
  useMetricAggregation,
} from '@decipad/editor-hooks';
import { getExprRef } from '@decipad/computer';
import { useCallback } from 'react';
import { findNodePath, getRange, toDOMRange } from '@udecode/plate-common';

export const Metric: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_METRIC);
  const {
    id,
    blockId,
    aggregation: aggregationId,
    comparisonBlockId,
    comparisonAggregation: comparisonAggregationId,
  } = element;

  const editor = useMyEditorRef();
  const computer = useComputer();
  const insideLayout = useInsideLayoutContext();
  const readOnly = useIsEditorReadOnly();
  const onEdit = useEditElement(element);

  /**
   * Workaround for a bug in Chrome 127+ that causes the selection to revert to
   * its previous location when clicking the edit button.
   *
   * TODO: Remove this workaround when the bug is fixed in Slate or a stable
   * release of Chrome.
   *
   * Decipad issue: https://github.com/decipad/decipad/issues/6940
   * Slate issue: https://github.com/ianstormtaylor/slate/issues/5791
   * Chrome issue: https://issues.chromium.org/issues/389368412
   */
  const onEditWithChrome127Workaround = useCallback(() => {
    onEdit();

    const path = findNodePath(editor, element);
    if (!path) return;
    const range = getRange(editor, path);
    const domRange = toDOMRange(editor, range);
    if (!domRange) return;
    document
      .getSelection()
      ?.setBaseAndExtent(
        domRange.endContainer,
        domRange.endOffset,
        domRange.startContainer,
        domRange.startOffset
      );
  }, [onEdit, editor, element]);

  const { aggregation } = useMetricAggregation({ blockId, aggregationId });
  const { aggregation: comparisonAggregation } = useMetricAggregation({
    blockId: comparisonBlockId,
    aggregationId: comparisonAggregationId,
  });

  const blockRef = getExprRef(blockId);
  const comparisonBlockRef = getExprRef(comparisonBlockId);

  const expression = aggregation?.expression(blockRef, { sum: '' }) ?? blockRef;
  const comparisonExpresison =
    comparisonAggregation?.expression(comparisonBlockRef, { sum: '' }) ??
    comparisonBlockRef;

  /**
   * Optimization: `computer.getBlockIdResult$` produces a result much faster
   * than `useExpressionResult` does. Use it instead if the main value does not
   * use an aggregation.
   */
  const unaggregatedMainResult =
    computer.getBlockIdResult$.use(blockId)?.result;
  const aggregatedMainResult = useExpressionResult(expression, {
    enabled: !!aggregation,
  });
  const mainResult = aggregation
    ? aggregatedMainResult
    : unaggregatedMainResult;

  const trendResult = useExpressionResult(
    `trend([${comparisonExpresison}, ${expression}])`
  );

  const { color: defaultColor } = useEditorStylesContext();

  const {
    color: elementColor = 'auto',
    trendColor: elementTrendColor = 'trend',
  } = element;

  const color = elementColor === 'auto' ? defaultColor : elementColor;

  const trendColor =
    elementTrendColor === 'auto' ? defaultColor : elementTrendColor;

  return (
    <div
      {...attributes}
      contentEditable={false}
      id={id}
      css={{ height: '100%' }}
    >
      <DraggableBlock
        blockKind="interactive"
        element={element}
        fullHeight={insideLayout}
      >
        <UIMetric
          readOnly={readOnly}
          caption={element.caption}
          mainResult={mainResult ?? undefined}
          trendResult={trendResult ?? undefined}
          comparisonDescription={element.comparisonDescription}
          formatting={element.formatting}
          color={color}
          trendColor={trendColor}
          maxWidth={!insideLayout}
          fullHeight={insideLayout}
          onClickEdit={onEditWithChrome127Workaround}
        >
          {children}
        </UIMetric>
      </DraggableBlock>
    </div>
  );
};
