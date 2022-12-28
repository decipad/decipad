import { Result, SerializedType } from '@decipad/computer';
import { BehaviorSubject } from 'rxjs';
import { AggregationKind, DataGroup, VirtualColumn } from '../../types';

export interface GenerateSmartRowProps {
  columns: VirtualColumn[];
  columnIndex: number;
  aggregationTypes: (AggregationKind | undefined)[];
  subProperties: {
    type: SerializedType;
    value: Result.Comparable;
    name: string;
  }[];
  parentHighlight$?: BehaviorSubject<boolean>;
  global?: boolean;
}

export const generateSmartRow = ({
  columns,
  columnIndex,
  aggregationTypes,
  subProperties,
  parentHighlight$,
  global = false,
}: GenerateSmartRowProps): DataGroup => {
  const [firstColumn, ...rest] = columns;

  return {
    elementType: 'smartrow',
    children:
      rest.length > 0
        ? [
            generateSmartRow({
              columns: rest,
              columnIndex: columnIndex + 1,
              aggregationTypes,
              subProperties,
              parentHighlight$,
              global,
            }),
          ]
        : [],
    column: firstColumn,
    columnIndex,
    subProperties,
    parentHighlight$,
    global,
  };
};
