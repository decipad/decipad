import {
  AvailableSwatchColor,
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
import { useComputer, useEditElement } from '@decipad/editor-hooks';
import { useCallback } from 'react';
import { findNodePath, getRange, toDOMRange } from '@udecode/plate-common';

export const Metric: PlateComponent = ({ attributes, element, children }) => {
  assertElementType(element, ELEMENT_METRIC);

  const computer = useComputer();
  const insideLayout = useInsideLayoutContext();
  const readOnly = useIsEditorReadOnly();
  const onEdit = useEditElement(element);
  const editor = useMyEditorRef();

  const mainResultId = element.id;
  const trendResultId = `${element.id}-trend`;

  const mainResult = computer.getBlockIdResult$.use(mainResultId)?.result;

  const trendResult = computer.getBlockIdResult$.use(trendResultId)?.result;

  const { color: defaultColor } = useEditorStylesContext();
  const { color: elementColor = 'auto' } = element;
  const { trendColor: elementTrendColor = 'trend' } = element;

  const color = elementColor === 'auto' ? defaultColor : elementColor;
  const trendColor =
    elementTrendColor === 'auto' ? defaultColor : elementTrendColor;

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

  return (
    <DraggableBlock
      blockKind="interactive"
      element={element}
      slateAttributes={attributes}
    >
      <UIMetric
        readOnly={readOnly}
        caption={element.caption}
        mainResult={mainResult ?? undefined}
        trendResult={trendResult ?? undefined}
        comparisonDescription={element.comparisonDescription}
        formatting={element.formatting}
        color={color as AvailableSwatchColor}
        trendColor={trendColor as AvailableSwatchColor | 'trend'}
        maxWidth={!insideLayout}
        fullHeight={insideLayout}
        onClickEdit={onEditWithChrome127Workaround}
      >
        {children}
      </UIMetric>
    </DraggableBlock>
  );
};
