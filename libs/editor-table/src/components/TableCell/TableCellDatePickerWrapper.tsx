import { useMemo, useCallback } from 'react';
import { format, parse } from 'date-fns';
import DatePicker from 'react-datepicker';
import { useCanUseDom } from '@decipad/react-utils';
import { dateFormatForGranularity } from 'libs/ui/src/utils/dateFormatForGranularity';
import type { CellTextEditingProps } from '../../types';

export const TableCellDatePickerWrapper = ({
  cellProps: {
    value,
    cellType,
  },
  children,
  onChange,
  onConfirm,
}: CellTextEditingProps & {
  children: React.ReactNode;
}) => {
  // Should always be true, but TypeScript doesn't know that
  const isDate = cellType?.kind === 'date';

  const dateFormat = useMemo(() => dateFormatForGranularity(cellType), [cellType]);

  const dateValue = useMemo(() => {
    if (dateFormat) {
      const d = parse(value, dateFormat, new Date());
      return d != null && !Number.isNaN(d.valueOf()) ? d : undefined;
    }
    return undefined;
  }, [dateFormat, value]);

  const setDateValue = useCallback(
    (newDateValue: Date | null) => {
      if (newDateValue != null && dateFormat) {
        onChange(format(newDateValue, dateFormat));

        // Close the cell editor when a date is selected
        onConfirm();
      }
    },
    [dateFormat, onChange, onConfirm],
  );

  const showTimeSelect = isDate && [
    'hour',
    'minute',
    'second',
    'millisecond',
  ].includes(cellType.date);

  const showMonthYearPicker = isDate && cellType.date === 'month';
  const showYearPicker = isDate && cellType.date === 'year';

  const portalId = useCanUseDom() ? 'date-picker-portal' : undefined;

  /**
   * Putting the children in customInput causes onChange to be called whenever
   * the input is changed to a valid date. The empty fragment and maxHeight
   * remove DatePicker's default input without breaking its ARIA live region.
   */
  return (
    <>
      <div css={{ maxHeight: 0 }}>
        <DatePicker
          open
          dateFormat={dateFormat || 'yyyy-MM-dd'}
          selected={dateValue}
          onChange={setDateValue}
          customInput={<></>}
          showTimeSelect={showTimeSelect}
          showMonthYearPicker={showMonthYearPicker}
          showYearPicker={showYearPicker}
          portalId={portalId}
          todayButton="Today"
          timeClassName={() => 'deci-datepicker-selectable'}
        />
      </div>

      {children}
    </>
  );
};
