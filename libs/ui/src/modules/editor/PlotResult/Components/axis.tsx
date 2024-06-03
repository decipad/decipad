import { XAxis, YAxis } from 'recharts';
import { chartAxisFontStyles } from '../Charts/styles';
import { domainPadded, formatNumbersForCharts } from '../helpers';
import { AxisProps } from './types';

export const horizontalAxis = ({
  startFromZero,
  xColumnName,
  groupByX,
  tickFormatter,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    style={chartAxisFontStyles}
    type={'category'}
    allowDuplicatedCategory={!groupByX}
    dataKey={xColumnName}
    axisLine={false}
    tickLine={false}
  />,
  <YAxis
    key="y-axis"
    style={chartAxisFontStyles}
    axisLine={false}
    tickLine={false}
    mirror={true}
    dy={-10}
    type="number"
    tickFormatter={tickFormatter || formatNumbersForCharts}
    domain={
      startFromZero
        ? [0, 'auto']
        : ([dataMin, dataMax]: [number, number]) =>
            domainPadded([dataMin, dataMax])
    }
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
    style={chartAxisFontStyles}
    type={'number'}
    tickFormatter={tickFormatter || formatNumbersForCharts}
    axisLine={false}
    tickLine={false}
    domain={
      startFromZero
        ? [0, 'auto']
        : ([dataMin, dataMax]: [number, number]) =>
            domainPadded([dataMin, dataMax])
    }
  />,
  <YAxis
    key="y-axis"
    style={chartAxisFontStyles}
    axisLine={false}
    tickLine={false}
    mirror={true}
    dy={-10}
    dataKey={xColumnName}
    type="category"
    allowDuplicatedCategory={!groupByX}
  />,
];
