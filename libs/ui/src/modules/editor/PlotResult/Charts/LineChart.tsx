import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo, useState } from 'react';
import {
  Area,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { horizontalAxis, verticalAxis } from '../Components/axis';
import { renderGrid } from '../Components/grid';
import { plotBorder } from '../Components/styles';
import {
  calculateGrowth,
  chartHeight,
  defaultChartMargins,
  renderLineLabel,
  renderLineTooltipWithData,
  renderPieLegend,
  tooltipLineColor,
} from '../helpers';
import { LineChartProps } from './types';

export const LineChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  grid = true,
  startFromZero = true,
  groupByX = false,
  showDataLabel = false,
}: LineChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const [chartDimensions, setChartDimensions] = useState({
    width: 0,
    height: 0,
  });
  const tableWithGrowth = useMemo(
    () => calculateGrowth({ table, yColumnNames }),
    [table, yColumnNames]
  );

  const renderTooltip = useMemo(
    () =>
      renderLineTooltipWithData({ xColumnName, yColumnNames, tableWithGrowth }),
    [xColumnName, yColumnNames, tableWithGrowth]
  );

  const xyAxis = useMemo(
    () => horizontalAxis({ startFromZero, xColumnName, groupByX }),
    [groupByX, startFromZero, xColumnName]
  );

  const yxAxis = useMemo(
    () => verticalAxis({ startFromZero, xColumnName, groupByX }),
    [groupByX, startFromZero, xColumnName]
  );

  const renderLabelForLine = useMemo(
    () => renderLineLabel(chartDimensions),
    [chartDimensions]
  );

  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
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
      <ComposedChart
        data={table}
        margin={defaultChartMargins}
        layout={orientation}
      >
        <defs>
          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor={colors[0].hex}
              stopOpacity="0.1"
            ></stop>
            <stop offset="95%" stopColor={plotBorder} stopOpacity="0.1"></stop>
          </linearGradient>
        </defs>

        {grid && renderGrid()}
        <Tooltip
          content={renderTooltip}
          cursor={{
            stroke: tooltipLineColor(isDarkTheme),
            strokeWidth: 1,
            strokeDasharray: '3 3',
          }}
        />
        {yColumnNames?.map((columnName, i) => {
          const currentColor = colors[i % colors.length].hex;
          return (
            <Line
              key={`${columnName}-${i}`}
              legendType="circle"
              type="monotone"
              dataKey={columnName}
              stroke={currentColor}
              strokeWidth={2}
              activeDot={{
                stroke: currentColor,
                fill: cssVar('backgroundMain'),
                r: 3,
              }}
              label={showDataLabel ? renderLabelForLine : undefined}
              dot={false}
            />
          );
        })}
        {yColumnNames?.length === 1 && (
          <Area
            type="monotone"
            dataKey={yColumnNames[0]}
            stroke={'none'}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorGradient)"
          />
        )}
        {orientation === 'horizontal' ? xyAxis : yxAxis}
        {yColumnNames && yColumnNames.length > 1 && (
          <Legend content={renderPieLegend} />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
