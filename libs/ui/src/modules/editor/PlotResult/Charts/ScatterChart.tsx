import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar, p10Bold } from 'libs/ui/src/primitives';
import {
  CartesianGrid,
  ScatterChart as ReScatterChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CustomTooltip } from '../Components';
import {
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  tooltipLineColor,
} from '../helpers';
import { ChartProps } from './types';

export const ScatterChart = ({
  table,
  xColumnName,
  yColumnName,
  orientation,
  colorScheme,
  grid,
  startFromZero,
  labelColumnName,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  const dotColor = colors[0].hex;
  return (
    <ResponsiveContainer width={'100%'} height={300}>
      <ReScatterChart margin={defaultChartMargins} layout={orientation}>
        {grid && (
          <CartesianGrid
            stroke={cssVar('borderSubdued')}
            horizontal={true}
            vertical={true}
          />
        )}
        <Tooltip
          content={
            <CustomTooltip
              labelColumnName={labelColumnName}
              customColor={dotColor}
            />
          }
          cursor={{
            stroke: tooltipLineColor(isDarkTheme),
            strokeWidth: 1,
            strokeDasharray: '4 4',
          }}
        />
        {orientation === 'horizontal' ? (
          <>
            <XAxis
              style={p10Bold}
              dataKey={xColumnName}
              name={xColumnName}
              type={'number'}
              tickFormatter={formatNumbersForCharts}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
            />
            <YAxis
              style={p10Bold}
              type={'number'}
              dataKey={yColumnName}
              name={yColumnName}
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
            <YAxis
              style={p10Bold}
              dataKey={xColumnName}
              name={'xColumnName'}
              type={'number'}
              tickFormatter={formatNumbersForCharts}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
            />
            <XAxis
              style={p10Bold}
              type={'number'}
              dataKey={yColumnName}
              name={'yColumnName'}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
              tickFormatter={formatNumbersForCharts}
            />
          </>
        )}

        <Scatter
          name={`scatter`}
          data={table}
          fill={dotColor}
          stroke={dotColor}
          strokeWidth={2}
          shape="circle"
          legendType="circle"
        />
      </ReScatterChart>
    </ResponsiveContainer>
  );
};
