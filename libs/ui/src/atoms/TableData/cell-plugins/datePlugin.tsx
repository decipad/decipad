import type { CellPlugin } from '../types';
import { matchCellKind } from '../matchCellKind';
import { TableDataDatePickerWrapper } from '../TableDataDatePickerWrapper';

export const datePlugin: CellPlugin = {
  query: matchCellKind('date'),
  userContentOnly: true,
  useRenderAboveTextEditor: (children, cellProps) => (
    <TableDataDatePickerWrapper {...cellProps}>
      {children}
    </TableDataDatePickerWrapper>
  ),
};
