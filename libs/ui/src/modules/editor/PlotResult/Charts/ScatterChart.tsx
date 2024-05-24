import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import {
  CartesianGrid,
  ScatterChart as ReScatterChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { CustomTooltip } from '../Components';
import {
  chartHeight,
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  tooltipLineColor,
} from '../helpers';
import { ChartProps, MarkType } from './types';
import { chartAxisFontStyles } from './styles';

export const symbolForMarkType = (markType?: MarkType) => {
  switch (markType) {
    case 'point':
      return 'cross';
    case 'square':
      return 'square';
    case 'tick':
      return 'wye';
  }
  return 'circle';
};

export const ScatterChart = ({
  table,
  xColumnName,
  yColumnName,
  orientation,
  colorScheme,
  grid,
  startFromZero,
  labelColumnName,
  sizeColumnName,
  markType,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  const dotColor = colors[0].hex;
  const symbol = symbolForMarkType(markType);
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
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
              type="Scatter"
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
              style={chartAxisFontStyles}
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
              style={chartAxisFontStyles}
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
              style={chartAxisFontStyles}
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
              style={chartAxisFontStyles}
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
        {sizeColumnName && (
          <ZAxis
            type="number"
            dataKey={sizeColumnName}
            //  domain={[0, 500]}
            // range={[0, 150]}
          />
        )}
        <Scatter
          name={`scatter`}
          data={table}
          fill={dotColor}
          shape={symbol}
          legendType={symbol}
        />
      </ReScatterChart>
    </ResponsiveContainer>
  );
};
