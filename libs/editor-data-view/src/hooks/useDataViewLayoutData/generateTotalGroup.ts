import { Result } from '@decipad/computer';
import { AggregationKind, DataGroupElement, VirtualColumn } from '../../types';
import { generateSmartRow } from './generateSmartRow';

interface GenerateTotalGroupProps {
  columns: VirtualColumn[];
  aggregationTypes: (AggregationKind | undefined)[];
}

export const generateTotalGroup = ({
  columns,
  aggregationTypes,
}: GenerateTotalGroupProps): DataGroupElement | undefined => {
  if (!aggregationTypes.some(Boolean)) {
    return undefined;
  }
  return {
    elementType: 'group',
    id: 'total',
    type: { kind: 'string' },
    value: 'Total' as Result.Comparable,
    children: [
      generateSmartRow({
        columns,
        columnIndex: 1,
        aggregationTypes,
        previousColumns: [],
        global: true,
      }),
    ],
    collapsible: false,
    columnIndex: -1,
    global: true,
  };
};
