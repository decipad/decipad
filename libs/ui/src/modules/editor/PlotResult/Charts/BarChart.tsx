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
import { CustomTooltip } from '../Components';
import { RadiusProps } from '../Components/types';
import {
  chartHeight,
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  renderPieLegend,
  tooltipLineColor,
} from '../helpers';
import { chartAxisFontStyles } from './styles';
import { BarChartProps } from './types';

const radiusSize = 4;
const roundedEndsHorizontal = [radiusSize, radiusSize, 0, 0] as RadiusProps;
const roundedEndsVertical = [0, radiusSize, radiusSize, 0] as RadiusProps;

export const BarChart = ({
  table,
  xColumnName,
  yColumnNames,
  orientation,
  colorScheme,
  grid,
  startFromZero,
  barVariant,
}: BarChartProps) => {
  const stackId = barVariant && barVariant !== 'grouped' ? '1' : undefined;
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  const radiusFor = (
    isLastIteration: boolean
  ): [number, number, number, number] =>
    barVariant === 'grouped'
      ? orientation === 'horizontal'
        ? roundedEndsHorizontal
        : roundedEndsVertical
      : isLastIteration && barVariant === 'stacked'
      ? orientation === 'horizontal'
        ? roundedEndsHorizontal
        : roundedEndsVertical
      : [0, 0, 0, 0];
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
        {yColumnNames?.map((columnName, i) => {
          const isLastIteration = i === yColumnNames.length - 1;
          const currentColor = colors[(i + 1) % colors.length].hex;
          return (
            <Bar
              key={`${columnName}-${i}`}
              legendType="circle"
              dataKey={columnName}
              fill={currentColor}
              radius={radiusFor(isLastIteration)}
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

        {yColumnNames.length > 0 && <ReLegend content={renderPieLegend} />}
      </ReBarChart>
    </ResponsiveContainer>
  );
};
