import { AST } from '@decipad/computer';
import { once } from 'ramda';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { Subscription } from 'rxjs';
import { AggregationKind, DataGroup } from '../../types';
import { Element as GroupElement } from '../../utils/treeToTable';
import { HeaderProps, SmartProps } from '../PowerTableDataLayout';

interface PowerTableDataGroupElementProps {
  element: GroupElement<DataGroup>;
  sourceVariableName?: string;
  Header: FC<HeaderProps>;
  SmartCell: FC<SmartProps>;
  aggregationType: AggregationKind | undefined;
}

const PowerTableDataGroupElement: FC<PowerTableDataGroupElementProps> = ({
  element,
  sourceVariableName,
  Header,
  SmartCell,
  aggregationType,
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

  const columnName =
    element.elementType === 'smartrow' ? element.columnName : undefined;

  const aggregationExpression = useMemo(():
    | undefined
    | (() => AST.Expression) => {
    if (columnName == null || !aggregationType || sourceVariableName == null) {
      return;
    }
    return once((): AST.Expression => {
      return {
        type: 'function-call',
        args: [
          {
            type: 'funcref',
            args: [aggregationType],
          },
          {
            type: 'argument-list',
            args: [
              {
                type: 'property-access',
                args: [
                  {
                    type: 'ref',
                    args: [sourceVariableName],
                  },
                  columnName,
                ],
              },
            ],
          },
        ],
      };
    });
  }, [aggregationType, columnName, sourceVariableName]);

  return element.elementType === 'group' ? (
    <Header
      type={element.type}
      value={element.value}
      rowSpan={element.rowspan}
      colSpan={element.colspan}
      onHover={onHover}
      hover={parentHover || selfHover}
    />
  ) : (
    (element.column && aggregationExpression && (
      <SmartCell
        rowSpan={element.rowspan}
        colSpan={element.colspan}
        column={element.column}
        aggregationType={aggregationType}
        aggregationExpression={aggregationExpression()}
        onHover={onHover}
        hover={parentHover || selfHover}
      />
    )) ||
      null
  );
};

interface PowerTableDataGroupProps {
  sourceVariableName?: string;
  group: GroupElement<DataGroup>[];
  selectedAggregationTypes: Array<AggregationKind | undefined>;
  Header: FC<HeaderProps>;
  SmartCell: FC<SmartProps>;
}

export const PowerTableDataGroup: FC<PowerTableDataGroupProps> = ({
  sourceVariableName,
  group,
  selectedAggregationTypes,
  Header,
  SmartCell,
}: PowerTableDataGroupProps) => {
  return (
    <>
      {group.map((element, index) => (
        <PowerTableDataGroupElement
          key={index}
          element={element}
          aggregationType={selectedAggregationTypes[element.columnIndex]}
          sourceVariableName={sourceVariableName}
          Header={Header}
          SmartCell={SmartCell}
        />
      ))}
    </>
  );
};
