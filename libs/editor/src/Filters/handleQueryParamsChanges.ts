import { IdentifiedBlock } from '@decipad/computer-interfaces';
import { parseBlockOrThrow } from '@decipad/computer';
import { getPeriodComparison } from './getPeriodComparison';
import { intervals, lastPeriods } from './TimePeriod';

export const handleQueryParamsChanges = (
  onChange: (queryBlocks: IdentifiedBlock[]) => void
) => {
  const searchParams = new URLSearchParams(window.location.search);
  const startDate = searchParams.get('FilterStartDate');
  const interval = searchParams.get('FilterInterval');
  const lastPeriod = searchParams.get('FilterLastPeriod');

  if (!startDate || !interval || !lastPeriod) return;

  // Validate interval
  const intervalEnum = intervals.find((i) => i === interval);
  if (!intervalEnum) return;

  // Validate last period
  const lastPeriodEnum = lastPeriods.find((i) => i === lastPeriod);
  if (!lastPeriodEnum) return;

  const { beginStartDate, endDate, compareStartDate, compareEndDate } =
    getPeriodComparison(new Date(startDate), intervalEnum, lastPeriodEnum);

  const blocks: IdentifiedBlock[] = Object.entries({
    beginStartDate,
    endDate,
    compareStartDate,
    compareEndDate,
  }).map(([key, date]) => {
    return {
      type: 'identified-block',
      id: `filter-${key}`,
      block: parseBlockOrThrow(`${{ name: `Filter${key}` }} = ${date}`),
      definesVariable: `Filter${key}`,
    };
  });

  onChange(blocks);
};
