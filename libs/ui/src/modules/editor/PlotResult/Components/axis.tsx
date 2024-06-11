import { XAxis, YAxis } from 'recharts';
import { chartAxisFontStyles } from '../Charts/styles';
import { domainPadded, formatNumbersForCharts } from '../helpers';
import { AxisProps } from './types';

export const propsForAllAxis = {
  style: chartAxisFontStyles,
  axisLine: false,
  tickLine: false,
};

export const propsForMirroredAxis = ({
  xAxisOffset = 0,
  yAxisOffset = 0,
}: {
  xAxisOffset?: number;
  yAxisOffset?: number;
}) => ({
  mirror: true,
  dy: -10 + yAxisOffset,
  dx: xAxisOffset,
  orientation: 'right',
});

export const propsForNumberAxis = ({
  tickFormatter,
  startFromZero,
}: Pick<AxisProps, 'startFromZero' | 'tickFormatter'>) => ({
  tickFormatter: tickFormatter || formatNumbersForCharts,
  domain: startFromZero
    ? [0, 'auto']
    : ([dataMin, dataMax]: [number, number]) =>
        domainPadded([dataMin, dataMax]),
});

export const horizontalAxis = ({
  startFromZero,
  xColumnName,
  groupByX,
  tickFormatter,
  xAxisOffset = 0,
  yAxisOffset = 0,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    type="category"
    dataKey={xColumnName}
    allowDuplicatedCategory={!groupByX}
    {...propsForAllAxis}
  />,
  <YAxis
    key="y-axis"
    type="number"
    {...propsForMirroredAxis({ xAxisOffset, yAxisOffset })}
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
];

export const verticalAxis = ({
  startFromZero,
  xColumnName,
  groupByX,
  tickFormatter,
  xAxisOffset = 0,
  yAxisOffset = 0,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    type="number"
    dx={xAxisOffset}
    dy={yAxisOffset}
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
  <YAxis
    key="y-axis"
    type="category"
    dataKey={xColumnName}
    allowDuplicatedCategory={!groupByX}
    {...propsForMirroredAxis({})}
    {...propsForAllAxis}
  />,
];
