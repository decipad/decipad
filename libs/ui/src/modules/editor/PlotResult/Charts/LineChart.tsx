import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  Legend as ReLegend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CustomTooltip, Legend } from '../Components';
import {
  chartHeight,
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  tooltipLineColor,
} from '../helpers';
import { chartAxisFontStyles } from './styles';
import { ChartProps } from './types';

const renderLegend = (value: string) => {
  return <Legend value={value} />;
};

export const LineChart = ({
  table,
  xColumnName,
  yColumnName,
  otherColumnNames,
  orientation,
  colorScheme,
  grid,
  startFromZero,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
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
            vertical={false}
          />
        )}
        <Tooltip
          content={<CustomTooltip />}
          cursor={{
            stroke: tooltipLineColor(isDarkTheme),
            strokeWidth: 1,
            strokeDasharray: '4 4',
          }}
        />
        <Line
          legendType="circle"
          type="monotone"
          dataKey={yColumnName}
          stroke={colors[0].hex}
          strokeWidth={2}
          activeDot={{
            stroke: colors[0].hex,
            fill: cssVar('backgroundMain'),
            r: 3,
          }}
          dot={false}
        />
        {otherColumnNames?.length === 0 && (
          <Area
            type="monotone"
            dataKey={yColumnName}
            stroke={'none'}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorGradient)"
          />
        )}
        {otherColumnNames?.map((columnName, i) => {
          const currentColor = colors[(i + 1) % colors.length].hex;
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
        {orientation === 'horizontal' ? (
          <>
            <XAxis
              style={chartAxisFontStyles}
              type={'category'}
              dataKey={xColumnName}
            />
            <YAxis
              style={chartAxisFontStyles}
              type={'number'}
              tickFormatter={formatNumbersForCharts}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
            />
          </>
        ) : (
          <>
            <XAxis
              style={chartAxisFontStyles}
              type={'number'}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
              tickFormatter={formatNumbersForCharts}
            />
            <YAxis
              style={chartAxisFontStyles}
              type={'category'}
              dataKey={xColumnName}
            />
          </>
        )}

        {otherColumnNames && otherColumnNames.length > 0 && (
          <ReLegend
            wrapperStyle={{ left: 50 }}
            align="left"
            iconSize={10}
            formatter={renderLegend}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
