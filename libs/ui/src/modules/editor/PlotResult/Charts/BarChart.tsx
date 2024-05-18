import { useThemeFromStore } from '@decipad/react-contexts';
import {
  colorSchemes,
  cssVar,
  offWhite,
  p10Bold,
  transparency,
} from 'libs/ui/src/primitives';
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
import { domainPadded, formatNumbersForCharts } from '../helpers';
import { ChartProps } from './types';

const renderLegend = (value: string) => {
  return <Legend value={value} />;
};

export const BarChart = ({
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
    <ResponsiveContainer width={'100%'} height={300}>
      <ReBarChart data={table} margin={{ left: -20 }} layout={orientation}>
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
            fill: transparency(offWhite, 0.2).rgba,
          }}
        />
        <Bar legendType="circle" dataKey={yColumnName} fill={colors[0].hex} />
        {otherColumnNames?.map((columnName, i) => {
          const currentColor = colors[(i + 1) % colors.length].hex;
          return (
            <Bar
              key={`${columnName}-${i}`}
              legendType="circle"
              dataKey={columnName}
              fill={currentColor}
            />
          );
        })}
        {orientation === 'horizontal' ? (
          <>
            <XAxis style={p10Bold} type={'category'} dataKey={xColumnName} />
            <YAxis
              style={p10Bold}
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
              style={p10Bold}
              type={'number'}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
              tickFormatter={formatNumbersForCharts}
            />
            <YAxis style={p10Bold} type={'category'} dataKey={xColumnName} />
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
