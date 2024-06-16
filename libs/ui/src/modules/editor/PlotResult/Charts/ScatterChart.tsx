import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from 'libs/ui/src/primitives';
import { useMemo, useState } from 'react';
import {
  LabelList,
  ScatterChart as ReScatterChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  propsForAllAxis,
  propsForMirroredAxis,
  propsForNumberAxis,
  renderAxisLabel,
} from '../Components/axis';
import { renderGrid } from '../Components/grid';
import {
  chartHeight,
  defaultChartMargins,
  renderScatterLabel,
  renderScatterTooltip,
} from '../helpers';
import { tooltipCursorStyle } from './styles';
import { ScatterChartProps } from './types';

export const ScatterChart = ({
  table,
  xColumnName,
  yColumnNames,
  labelColumnName,
  sizeColumnName,
  colorScheme,
  grid = true,
  startFromZero = true,
  orientation = 'horizontal',
  showDataLabel = false,
  xAxisLabel,
  yAxisLabel,
  setXAxisLabel,
  setYAxisLabel,
  isExporting,
}: ScatterChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const [chartDimensions, setChartDimensions] = useState({
    width: 0,
    height: 0,
  });
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  const dotColor = colors[0].hex;
  const yColumnName = useMemo(() => yColumnNames[0], [yColumnNames]);
  const renderLabelForScatterTop = useMemo(
    () => renderScatterLabel({ ...chartDimensions, top: true }),
    [chartDimensions]
  );
  const renderLabelForScatterBottom = useMemo(
    () => renderScatterLabel({ ...chartDimensions, top: false }),
    [chartDimensions]
  );
  const renderTooltip = useMemo(
    () =>
      renderScatterTooltip({
        labelColumnName,
        dotColor,
      }),
    [labelColumnName, dotColor]
  );
  return (
    <ResponsiveContainer
      width={'100%'}
      height={chartHeight}
      onResize={(width, height) => {
        if (width && height) {
          setChartDimensions({
            width,
            height,
          });
        }
      }}
    >
      <ReScatterChart margin={defaultChartMargins} layout={orientation}>
        {grid && renderGrid('line-scatter-1')}
        <Tooltip
          content={renderTooltip}
          cursor={tooltipCursorStyle(isDarkTheme)}
        />
        {orientation === 'horizontal' ? (
          <>
            <XAxis
              type="number"
              dataKey={xColumnName}
              name={xColumnName}
              label={renderAxisLabel({
                axisLabel: xAxisLabel,
                setAxisLabel: setXAxisLabel,
                isExporting,
              })}
              {...propsForNumberAxis({ startFromZero })}
              {...propsForAllAxis}
            />
            <YAxis
              type="number"
              dataKey={yColumnName}
              name={yColumnName}
              label={renderAxisLabel({
                axisLabel: yAxisLabel,
                setAxisLabel: setYAxisLabel,
                isExporting,
                yAxis: true,
              })}
              {...propsForNumberAxis({ startFromZero })}
              {...propsForMirroredAxis}
              {...propsForAllAxis}
            />
          </>
        ) : (
          <>
            <XAxis
              type="number"
              dataKey={yColumnName}
              name={yColumnName}
              label={renderAxisLabel({
                axisLabel: xAxisLabel,
                setAxisLabel: setXAxisLabel,
                isExporting,
              })}
              {...propsForNumberAxis({ startFromZero })}
              {...propsForAllAxis}
            />
            <YAxis
              dataKey={xColumnName}
              name={xColumnName}
              type="number"
              label={renderAxisLabel({
                axisLabel: yAxisLabel,
                setAxisLabel: setYAxisLabel,
                isExporting,
                yAxis: true,
              })}
              {...propsForNumberAxis({ startFromZero })}
              {...propsForMirroredAxis}
              {...propsForAllAxis}
            />
          </>
        )}
        {sizeColumnName && (
          <ZAxis type="number" dataKey={sizeColumnName} name={sizeColumnName} />
        )}
        <Scatter
          name={`scatter`}
          data={table}
          fill={dotColor}
          shape={'circle'}
          legendType={'circle'}
        >
          {showDataLabel && [
            <LabelList
              dataKey={yColumnName}
              content={renderLabelForScatterTop}
            />,
            <LabelList
              dataKey={xColumnName}
              content={renderLabelForScatterBottom}
            />,
          ]}
        </Scatter>
      </ReScatterChart>
    </ResponsiveContainer>
  );
};
