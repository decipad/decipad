import { DatePickerWrapper } from '@decipad/ui';
import type { CellPlugin } from '../types';
import { matchCellKind } from '../matchCellKind';

export const datePlugin: CellPlugin = {
  query: matchCellKind('date'),
  userContentOnly: true,
  useRenderAboveTextEditor: (children, {
    cellProps: { value, cellType },
    onChange,
    onConfirm,
  }) => {
    if (cellType?.kind !== 'date') {
      throw new Error('expected date');
    }

    return (
      <DatePickerWrapper
        granularity={cellType.date}
        value={value}
        onChange={(newValue) => {
          onChange(newValue);
          onConfirm();
        }}
      >
        {children}
      </DatePickerWrapper>
    );
  },
};
