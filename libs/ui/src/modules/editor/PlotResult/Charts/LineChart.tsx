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
import { CustomTooltip } from '../Components';
import {
  chartHeight,
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  renderPieLegend,
  tooltipLineColor,
} from '../helpers';
import { chartAxisFontStyles } from './styles';
import { LineChartProps } from './types';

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
        {orientation === 'horizontal' ? (
          <>
            <XAxis
              style={chartAxisFontStyles}
              type={'category'}
              allowDuplicatedCategory={false}
              dataKey={xColumnName}
            />
            <YAxis
              style={chartAxisFontStyles}
              axisLine={false}
              tickLine={false}
              mirror={true}
              type={'number'}
              tickFormatter={formatNumbersForCharts}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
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
              allowDuplicatedCategory={false}
              dataKey={xColumnName}
            />
          </>
        )}

        {yColumnNames && yColumnNames.length > 1 && (
          <ReLegend content={renderPieLegend} />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
