import { LabelProps, XAxis, YAxis } from 'recharts';
import { chartAxisFontStyles } from '../Charts/styles';
import { chartHeight, domainPadded, formatNumbersForCharts } from '../helpers';
import { EditableAxisLabel } from './EditableAxisLabel';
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
  orientation: 'right' as const,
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

export const renderAxisLabel =
  ({
    axisLabel,
    setAxisLabel,
    yAxis = false,
    isExporting,
  }: {
    axisLabel?: string;
    yAxis?: boolean;
    isExporting?: boolean;
    setAxisLabel?: (label: string) => void;
  }) =>
  ({ x, y, viewBox }: LabelProps) =>
    (
      <EditableAxisLabel
        x={(x || viewBox?.x || 0) + 5}
        y={(y || viewBox?.y || chartHeight - 50) - 5}
        text={axisLabel}
        yAxis={yAxis}
        onTextChange={setAxisLabel}
        foreignObjectWidth={300}
        foreignObjectHeight={50}
        isExporting={isExporting}
      />
    );

export const horizontalAxis = ({
  startFromZero,
  xColumnName,
  tickFormatter,
  xAxisOffset = 0,
  yAxisOffset = 0,
  xAxisLabel,
  setXAxisLabel,
  yAxisLabel,
  setYAxisLabel,
  isExporting,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    type="category"
    label={renderAxisLabel({
      axisLabel: xAxisLabel,
      setAxisLabel: setXAxisLabel,
      isExporting,
    })}
    dataKey={xColumnName}
    {...propsForAllAxis}
  />,
  <YAxis
    key="y-axis"
    type="number"
    label={renderAxisLabel({
      axisLabel: yAxisLabel,
      setAxisLabel: setYAxisLabel,
      isExporting,
      yAxis: true,
    })}
    {...propsForMirroredAxis({ xAxisOffset, yAxisOffset })}
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
];

export const verticalAxis = ({
  startFromZero,
  xColumnName,
  tickFormatter,
  xAxisOffset = 0,
  yAxisOffset = 0,
  xAxisLabel,
  setXAxisLabel,
  yAxisLabel,
  setYAxisLabel,
  isExporting,
}: AxisProps) => [
  <XAxis
    key="x-axis"
    type="number"
    dx={xAxisOffset}
    dy={yAxisOffset}
    label={renderAxisLabel({
      axisLabel: xAxisLabel,
      setAxisLabel: setXAxisLabel,
      isExporting,
    })}
    {...propsForNumberAxis({ tickFormatter, startFromZero })}
    {...propsForAllAxis}
  />,
  <YAxis
    key="y-axis"
    type="category"
    dataKey={xColumnName}
    label={renderAxisLabel({
      axisLabel: yAxisLabel,
      setAxisLabel: setYAxisLabel,
      isExporting,
      yAxis: true,
    })}
    {...propsForMirroredAxis({})}
    {...propsForAllAxis}
  />,
];
