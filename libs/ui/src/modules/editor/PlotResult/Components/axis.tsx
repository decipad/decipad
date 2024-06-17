import { useEffect, useRef, useState } from 'react';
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
    position,
    chartDimensions,
  }: {
    axisLabel?: string;
    yAxis?: boolean;
    isExporting?: boolean;
    position?: 'center';
    chartDimensions?: { width: number; height: number };
    setAxisLabel?: (label: string) => void;
  }) =>
  ({ x, y, viewBox }: LabelProps) => {
    const [textWidth, setTextWidth] = useState(0);
    const [inputValue, setInputValue] = useState(axisLabel);

    const textRef = useRef<SVGTextElement>(null);

    useEffect(() => {
      if (textRef.current) {
        setTextWidth(textRef.current.getComputedTextLength());
      }
    }, [inputValue]);

    const foreignObjectWidth = 300;
    const foreignObjectHeight = 50;
    const adjustedX = (x || viewBox?.x || 0) + 5;
    const adjustedY = (y || viewBox?.y || chartHeight - 50) - 5;
    const yOffset = yAxis ? 20 : 0;
    const xOffset = yAxis ? -foreignObjectWidth : 0;
    const xOffset2 = yAxis ? 45 : 0;
    const inputOffset = -28;
    const foreignObjectX = adjustedX + xOffset + xOffset2;
    const foreignObjectY = adjustedY + inputOffset + yOffset;
    const textX = adjustedX + (yAxis ? -textWidth : 0) + xOffset2;
    const textY = adjustedY + yOffset;
    return (
      <EditableAxisLabel
        foreignObjectX={foreignObjectX}
        foreignObjectY={foreignObjectY}
        textX={textX}
        textY={textY}
        text={axisLabel}
        yAxis={yAxis}
        onTextChange={setAxisLabel}
        foreignObjectWidth={foreignObjectWidth}
        foreignObjectHeight={foreignObjectHeight}
        isExporting={isExporting}
        inputValue={inputValue}
        setInputValue={setInputValue}
        textRef={textRef}
      />
    );
  };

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
