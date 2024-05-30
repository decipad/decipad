import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import {
  Area,
  CartesianGrid,
  AreaChart as ReAreaChart,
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
import { AreaChartProps } from './types';

const renderLegend = (value: string) => {
  return <Legend value={value} />;
};

const toPercent = (decimal: number) => `${(decimal * 100).toFixed(0)}%`;

export const AreaChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  grid = true,
  startFromZero = true,
  stackOffset = 'none',
}: AreaChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
      <ReAreaChart
        stackOffset={stackOffset}
        data={table}
        margin={defaultChartMargins}
        layout={orientation}
      >
        <defs>
          <linearGradient id="colorGradient0" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor={colors[0].hex}
              stopOpacity="0.9"
            ></stop>
            <stop
              offset="95%"
              stopColor={cssVar('backgroundSubdued')}
              stopOpacity="0.9"
            ></stop>
          </linearGradient>
          {yColumnNames?.map((_, i) => (
            <linearGradient
              key={i}
              id={`colorGradient${i + 1}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="5%"
                stopColor={colors[(i + 1) % colors.length].hex}
                stopOpacity="0.9"
              ></stop>
              <stop
                offset="95%"
                stopColor={cssVar('backgroundSubdued')}
                stopOpacity="0.9"
              ></stop>
            </linearGradient>
          ))}
        </defs>

        {grid && (
          <CartesianGrid
            stroke={cssVar('borderSubdued')}
            horizontal={true}
            vertical={false}
          />
        )}
        <Tooltip
          content={<CustomTooltip type="Area" />}
          cursor={{
            stroke: tooltipLineColor(isDarkTheme),
            strokeWidth: 1,
            strokeDasharray: '4 4',
          }}
        />
        {yColumnNames?.map((columnName, i) => {
          const currentColor = colors[(i + 1) % colors.length].hex;
          return (
            <Area
              key={`${columnName}-${i}`}
              type="monotone"
              dataKey={columnName}
              stroke={currentColor}
              stackId="1"
              strokeWidth={2}
              activeDot={{
                stroke: currentColor,
                fill: cssVar('backgroundMain'),
                r: 3,
              }}
              dot={false}
              fillOpacity={1}
              fill={
                stackOffset === 'none'
                  ? `url(#colorGradient${i + 1})`
                  : currentColor
              }
              legendType="circle"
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
              tickFormatter={
                stackOffset === 'none' ? formatNumbersForCharts : toPercent
              }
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
              tickFormatter={
                stackOffset === 'none' ? formatNumbersForCharts : toPercent
              }
            />
            <YAxis
              style={chartAxisFontStyles}
              type={'category'}
              dataKey={xColumnName}
            />
          </>
        )}

        {yColumnNames && yColumnNames.length > 0 && (
          <ReLegend
            wrapperStyle={{ left: 50 }}
            align="left"
            iconSize={10}
            formatter={renderLegend}
          />
        )}
      </ReAreaChart>
    </ResponsiveContainer>
  );
};
