import DatePicker from 'react-datepicker';
import {
  DEFAULT_LAST_PERIOD,
  DEFAULT_INTERVAL,
  lastPeriods,
  intervals,
} from 'libs/notebook-tabs/src/params/types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Interval, LastPeriod } from '@decipad/notebook-tabs';
import { useNavigate } from 'react-router-dom';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { isValid } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'libs/ui/src/ui/select';
import { Clock } from 'lucide-react';
import { Input } from 'libs/ui/src/ui/input';

const ChatAIDatePicker = () => {
  const query = useRouteParams(notebooks({}).notebook);
  const navigate = useNavigate();

  // Validate start date. If not found or invalid, use today's date.
  const startDate = (
    query.FilterStartDate && isValid(new Date(query.FilterStartDate))
      ? new Date(query.FilterStartDate)
      : new Date()
  )
    .toISOString()
    .split('T')[0];

  const intervalEnum = intervals.find(
    (i) => i.toLowerCase() === query.FilterInterval?.toLowerCase()
  );
  const lastPeriodEnum = lastPeriods.find(
    (i) => i.toLowerCase() === query.FilterLastPeriod?.toLowerCase()
  );

  const initialInterval = intervalEnum ?? DEFAULT_INTERVAL;
  const lastPeriod = lastPeriodEnum ?? DEFAULT_LAST_PERIOD;

  const [interval, setInterval] = useState<Interval>(
    initialInterval ?? 'Month'
  );

  const handleIntervalChange = (value: string) => {
    setInterval(value as Interval);
  };

  const handleOnChange = useCallback(
    ({
      newStartDate,
      newInterval,
      newLastPeriod,
    }: {
      newStartDate: Date | null;
      newInterval: Interval;
      newLastPeriod: LastPeriod;
    }) => {
      if (!newStartDate) return;

      const formattedDate = newStartDate.toISOString().split('T')[0];

      if (
        query.FilterStartDate !== formattedDate ||
        query.FilterInterval !== newInterval ||
        query.FilterLastPeriod !== newLastPeriod
      ) {
        const searchParams = new URLSearchParams();
        searchParams.set('FilterStartDate', formattedDate);
        searchParams.set('FilterInterval', newInterval);
        searchParams.set('FilterLastPeriod', newLastPeriod);

        navigate(`${window.location.pathname}?${searchParams.toString()}`);
      }
    },
    [navigate, query]
  );

  const [inputWidth, setInputWidth] = useState<number>(60);
  const pickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pickerRef.current) {
      const datePickerInput = pickerRef.current.querySelector('input');
      if (datePickerInput) {
        // Get the text content and measure its width
        const text = datePickerInput.value || datePickerInput.placeholder || '';
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (context) {
          // Get computed styles to match the actual font
          const computedStyle = window.getComputedStyle(datePickerInput);
          context.font = `${computedStyle.fontSize} ${computedStyle.fontFamily}`;
          const textWidth = context.measureText(text).width;
          setInputWidth(textWidth + 52); // Add some padding
        } else {
          // Fallback to element width
          setInputWidth(datePickerInput.offsetWidth);
        }
      }
    }
  }, [startDate, interval]);

  return (
    <div className="relative" ref={pickerRef} style={{ width: inputWidth }}>
      <Clock className="size-4 absolute top-1/2 left-3 -translate-y-1/2 z-10" />
      <DatePicker
        className="w-full"
        selected={startDate ? new Date(startDate) : null}
        showPopperArrow={false}
        onChange={(value) =>
          handleOnChange({
            newStartDate: value,
            newInterval: interval,
            newLastPeriod: lastPeriod,
          })
        }
        placeholderText="Invalid period"
        dateFormat={
          interval === 'Day'
            ? 'MMM dd yyyy'
            : interval === 'Week'
            ? "'W'II R"
            : interval === 'Month'
            ? 'MMM yyyy'
            : interval === 'Quarter'
            ? 'QQQ yyyy'
            : 'yyyy'
        }
        showQuarterYearPicker={interval === 'Quarter'}
        showMonthYearPicker={interval === 'Month'}
        showYearPicker={interval === 'Year'}
        showWeekPicker={interval === 'Week'}
        showWeekNumbers={interval === 'Week'}
        customInput={
          <Input className="pl-9 h-8 border-none shadow-none bg-transparent hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 rounded-full inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-70 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[1px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-default" />
        }
        calendarContainer={({ className, children }) => (
          <div className={className}>
            <Select onValueChange={handleIntervalChange} value={interval}>
              <SelectTrigger className="w-[calc(100%-16px)] mx-auto h-[32px]! mt-1 mb-2">
                <SelectValue>{interval}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {intervals.map((option) => (
                  <SelectItem value={option} key={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative">{children}</div>
          </div>
        )}
      />
    </div>
  );
};

export default ChatAIDatePicker;
