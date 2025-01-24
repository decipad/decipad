import type { Result } from '@decipad/language-interfaces';
import type { AnyElement } from '@decipad/editor-types';
import { useMyEditorRef } from '@decipad/editor-types';
import {
  DataViewTableHeader as DataViewTableHeaderUI,
  DraggableResult,
  useEventNoEffect,
} from '@decipad/ui';
import { css } from '@emotion/react';
import { deselect } from '@udecode/plate-common';
import { CaretDown, CaretRight } from 'libs/ui/src/icons';
import type { DragEvent, FC } from 'react';
import { useCallback, useEffect } from 'react';
import type { HeaderProps } from '../../types';
import { GroupAggregation } from '../GroupAggregation/GroupAggregation';
import { onDragStartSmartCell, SmartCell } from '../SmartCell';
import { useOnDragEnd } from 'libs/editor-components/src/utils';

const iconStyles = css({
  height: '16px',
  width: '16px',
  marginRight: '4px',
});

import { useComputer } from '@decipad/editor-hooks';
interface DataViewTableHeaderProps extends HeaderProps {
  element?: AnyElement;
}

export const DataViewTableHeader: FC<DataViewTableHeaderProps> = ({
  type,
  value,
  rowSpan = 1,
  colSpan = 1,
  alignRight,
  expandedGroups = [],
  onChangeExpandedGroups,
  groupId,
  collapsible,
  global,
  element,
  rotate,
  isFirstLevelHeader,
  aggregationType,
  aggregationResult,
  aggregationExpression,
  cellExpression,
}) => {
  const editor = useMyEditorRef();

  const handleCollapseGroupButtonPress = useEventNoEffect(
    useCallback((): void => {
      const { selection } = editor;
      if (selection) {
        deselect(editor);
      }
      if (!Array.isArray(expandedGroups)) return;

      const matchingGroupIndex = expandedGroups.indexOf(groupId);

      if (matchingGroupIndex !== -1) {
        return onChangeExpandedGroups(
          expandedGroups.filter((id) => id !== groupId)
        );
      }

      return onChangeExpandedGroups([...expandedGroups, groupId]);
    }, [expandedGroups, editor, groupId, onChangeExpandedGroups])
  );

  const computer = useComputer();

  const onDragStart = useCallback(
    (ev: DragEvent) => {
      cellExpression &&
        value &&
        typeof cellExpression === 'string' &&
        onDragStartSmartCell(editor)({
          computer,
          expression: cellExpression,
          result: { type: type!, value: value as Result.Result['value'] },
        })(ev);
    },
    [computer, editor, cellExpression, value, type]
  );

  const onDragEnd = useOnDragEnd();

  if (type == null) {
    return null;
  }

  const groupIsExpanded =
    !collapsible ||
    (Array.isArray(expandedGroups)
      ? expandedGroups.includes(groupId)
      : expandedGroups);

  const resultWrapperStyles = css({
    display: 'inline-flex',
    flexDirection: 'row',
    alignItems: 'center',
    fontWeight: '700',
    justifyContent: 'inherit',
    cursor: 'pointer',
    '&:hover': {
      opacity: 0.5,
    },
    height: '24px',
  });

  const groupAggregationWrapper = css({
    // display: 'block',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
  });

  return (
    <DataViewTableHeaderUI
      rowSpan={rowSpan}
      colSpan={groupIsExpanded ? colSpan : 1}
      alignRight={alignRight}
      global={global}
      rotate={rotate}
      isFirstLevelHeader={isFirstLevelHeader}
    >
      <div onClick={handleCollapseGroupButtonPress} css={resultWrapperStyles}>
        <>
          {collapsible ? (
            <span css={iconStyles} data-testid="data-view-row-expander">
              {groupIsExpanded ? <CaretDown /> : <CaretRight />}
            </span>
          ) : (
            <span css={iconStyles}></span>
          )}
          <DraggableResult
            label={aggregationType}
            result={{
              type,
              value: value as Result.Result['value'],
            }}
            element={element}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
          />
        </>
      </div>
      {aggregationType && (!collapsible || !groupIsExpanded) ? (
        <div css={groupAggregationWrapper}>
          <GroupAggregation
            aggregationType={aggregationType}
            element={element}
            aggregationResult={aggregationResult}
            aggregationExpression={aggregationExpression}
          />
        </div>
      ) : null}
    </DataViewTableHeaderUI>
  );
};
