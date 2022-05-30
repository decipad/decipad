import { FC } from 'react';
import { AggregationKind, DataGroup } from '../../types';
import { Element as GroupElement } from '../../utils/treeToTable';
import { HeaderProps, SmartProps } from '../PowerTableDataLayout';

interface PowerTableDataGroupProps {
  group: GroupElement<DataGroup>[];
  selectedAggregationTypes: Array<AggregationKind | undefined>;
  Header: FC<HeaderProps>;
  SmartCell: FC<SmartProps>;
}

export const PowerTableDataGroup: FC<PowerTableDataGroupProps> = ({
  group,
  selectedAggregationTypes,
  Header,
  SmartCell,
}: PowerTableDataGroupProps) => (
  <>
    {group.map((element, index) =>
      element.elementType === 'group' ? (
        <Header
          key={index}
          type={element.type}
          value={element.value}
          rowSpan={element.rowspan}
          colSpan={element.colspan}
        />
      ) : (
        element.column && (
          <SmartCell
            rowSpan={element.rowspan}
            colSpan={element.colspan}
            key={index}
            column={element.column}
            selectedAggregationType={
              selectedAggregationTypes[element.columnIndex]
            }
          />
        )
      )
    )}
  </>
);
