import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  colorSchemes,
  cssVar,
  grey500,
  p10Bold,
  transparency,
} from 'libs/ui/src/primitives';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as ReLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface LineChartProps {
  readonly table: any[];
  xColumnName: string;
  yColumnName: string;
  colorScheme: string;
  otherColumnNames?: string[];
}

// notes
// zooming in
// charts side by side with columns
const shadow1 = transparency(grey500, 0.02).rgba;
const shadow2 = transparency(grey500, 0.08).rgba;
const lineChartLegendStyle = css(p10Bold, { color: cssVar('textDefault') });

const renderLegend = (value: string) => {
  return <span css={lineChartLegendStyle}>{value}</span>;
};

export const LineChart = ({
  table,
  xColumnName,
  yColumnName,
  otherColumnNames,
  colorScheme,
}: LineChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer width={'100%'} height={300}>
      <ReLineChart data={table} margin={{ left: -20 }}>
        <CartesianGrid
          stroke={cssVar('borderSubdued')}
          horizontal={true}
          vertical={false}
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
        <XAxis style={p10Bold} dataKey={xColumnName} allowDecimals={true} />
        <YAxis style={p10Bold} />
        <Tooltip
          contentStyle={{
            backgroundColor: cssVar('backgroundMain'),
            boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
            border: `1px solid ${cssVar('borderSubdued')}`,
            borderRadius: '8px',
          }}
        />
        {otherColumnNames && otherColumnNames.length > 0 && (
          <Legend
            wrapperStyle={{ left: 50 }}
            align="left"
            iconSize={10}
            formatter={renderLegend}
          />
        )}
      </ReLineChart>
    </ResponsiveContainer>
  );
};
