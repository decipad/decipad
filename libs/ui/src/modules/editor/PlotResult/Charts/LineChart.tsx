import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  Legend as ReLegend,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CustomToolTripProps, CustomTooltip } from '../Components';
import { horizontalAxis, verticalAxis } from '../Components/axis';
import { chartHeight, defaultChartMargins, renderPieLegend } from '../helpers';
import { LineChartProps } from './types';

const renderLineTooltipWithData =
  (_: { yColumnNames: string[] }) => (opts: Partial<CustomToolTripProps>) => {
    return <CustomTooltip type={'Line'} {...opts} />;
  };

export const LineChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  grid = true,
  startFromZero = true,
}: LineChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const renderTooltip = useMemo(
    () => renderLineTooltipWithData({ yColumnNames }),
    [yColumnNames]
  );

  const xyAxis = useMemo(
    () => horizontalAxis({ startFromZero, xColumnName }),
    [startFromZero, xColumnName]
  );

  const yxAxis = useMemo(
    () => verticalAxis({ startFromZero, xColumnName }),
    [startFromZero, xColumnName]
  );
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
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
            <stop
              offset="95%"
              stopColor={cssVar('backgroundSubdued')}
              stopOpacity="0.1"
            ></stop>
          </linearGradient>
        </defs>

        {grid && (
          <CartesianGrid
            stroke={cssVar('borderSubdued')}
            horizontal={true}
            vertical={true}
            strokeDasharray="3 3"
          />
        )}
        <Tooltip content={renderTooltip} />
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
          <ReLegend content={renderPieLegend} />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
