import { XAxis, YAxis } from 'recharts';
import { chartAxisFontStyles } from '../Charts/styles';
import { domainPadded, formatNumbersForCharts } from '../helpers';
import { AxisProps } from './types';

export const propsForAllAxis = {
  style: chartAxisFontStyles,
  axisLine: false,
  tickLine: false,
};

export const propsForMirroredAxis = {
  mirror: true,
  dy: -10,
  orientation: 'right',
};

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
    {...propsForMirroredAxis}
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
];

export const verticalAxis = ({
  startFromZero,
  xColumnName,
  groupByX,
  tickFormatter,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    type="number"
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
  <YAxis
    key="y-axis"
    type="category"
    dataKey={xColumnName}
    allowDuplicatedCategory={!groupByX}
    {...propsForMirroredAxis}
    {...propsForAllAxis}
  />,
];
