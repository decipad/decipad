import type { CellPlugin } from '../types';
import { matchCellKind } from '../utils/matchCellKind';
import { TableCellDatePickerWrapper } from '../components/TableCell/TableCellDatePickerWrapper';

export const datePlugin: CellPlugin = {
  query: matchCellKind('date'),
  useRenderAboveTextEditor: (children, cellProps) => (
    <TableCellDatePickerWrapper {...cellProps}>
      {children}
    </TableCellDatePickerWrapper>
  ),
};
