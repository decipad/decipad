import { isCellAlignRight } from 'libs/editor-table/src/components';
import { FC, useCallback, useEffect, useState } from 'react';
import { Subscription } from 'rxjs';
import { AggregationKind, DataGroup } from '../../types';
import { Element as GroupElement } from '../../utils/treeToTable';
import { DataViewTableHeader, SmartCell } from '..';

interface DataViewDataGroupElementProps {
  tableName: string;
  element: GroupElement<DataGroup>;
  aggregationType: AggregationKind | undefined;
  expandedGroups: string[] | undefined;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
}

export const DataViewDataGroupElement: FC<DataViewDataGroupElementProps> = ({
  tableName,
  element,
  aggregationType,
  expandedGroups,
  onChangeExpandedGroups,
}) => {
  const [parentHover, setParentHover] = useState(false);
  const [selfHover, setSelfHover] = useState(false);

  useEffect(() => {
    let sub: Subscription;
    if (element.parentHighlight$) {
      sub = element.parentHighlight$.subscribe(setParentHover);
    }
    return () => {
      if (sub) {
        sub.unsubscribe();
      }
    };
  }, [element.parentHighlight$]);

  useEffect(() => {
    element.selfHighlight$?.next(parentHover || selfHover);
  }, [element.selfHighlight$, parentHover, selfHover]);

  const onHover = useCallback(
    (hover: boolean) => {
      setSelfHover(hover);
      if (element.selfHighlight$) {
        element.selfHighlight$.next(selfHover);
      }
    },
    [element.selfHighlight$, selfHover]
  );

  return element.elementType === 'group' ? (
    <DataViewTableHeader
      type={element.type}
      value={element.value}
      rowSpan={element.rowspan}
      colSpan={element.colspan}
      collapsible={element.collapsible}
      onHover={onHover}
      hover={parentHover || selfHover}
      alignRight={isCellAlignRight(element.type)}
      expandedGroups={expandedGroups}
      onChangeExpandedGroups={onChangeExpandedGroups}
      groupId={element.id || ''}
      global={element.global}
    />
  ) : (
    <SmartCell
      tableName={tableName}
      rowSpan={element.rowspan}
      colSpan={element.colspan}
      column={element.column}
      aggregationType={aggregationType}
      onHover={onHover}
      hover={parentHover || selfHover}
      alignRight={isCellAlignRight(element.column.type)}
      previousColumns={element.previousColumns}
      global={element.global}
    />
  );
};
