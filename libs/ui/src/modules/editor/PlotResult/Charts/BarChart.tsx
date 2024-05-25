import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import {
  Bar,
  CartesianGrid,
  BarChart as ReBarChart,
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

const radiusSize = 4;
const roundedEndsHorizontal = [radiusSize, radiusSize, 0, 0];
const roundedEndsVertical = [0, radiusSize, radiusSize, 0];

export const BarChart = ({
  table,
  xColumnName,
  yColumnName,
  otherColumnNames,
  orientation,
  colorScheme,
  grid,
  startFromZero,
  barVariant,
}: ChartProps) => {
  const stackId = barVariant && barVariant !== 'grouped' ? '1' : undefined;
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
      <ReBarChart
        data={table}
        margin={defaultChartMargins}
        layout={orientation}
        stackOffset={barVariant === 'stacked100' ? 'expand' : 'none'}
      >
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
            fill: tooltipLineColor(isDarkTheme),
          }}
        />
        <Bar
          legendType="circle"
          dataKey={yColumnName}
          radius={
            barVariant === 'grouped'
              ? orientation === 'horizontal'
                ? roundedEndsHorizontal
                : roundedEndsVertical
              : [0, 0, 0, 0]
          }
          fill={colors[0].hex}
          stackId={stackId}
        />
        {otherColumnNames?.map((columnName, i) => {
          const isLastIteration = i === otherColumnNames.length - 1;
          const currentColor = colors[(i + 1) % colors.length].hex;
          return (
            <Bar
              key={`${columnName}-${i}`}
              legendType="circle"
              dataKey={columnName}
              fill={currentColor}
              radius={
                barVariant === 'grouped'
                  ? orientation === 'horizontal'
                    ? roundedEndsHorizontal
                    : roundedEndsVertical
                  : isLastIteration && barVariant === 'stacked'
                  ? orientation === 'horizontal'
                    ? roundedEndsHorizontal
                    : roundedEndsVertical
                  : [0, 0, 0, 0]
              }
              stackId={stackId}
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
      </ReBarChart>
    </ResponsiveContainer>
  );
};
