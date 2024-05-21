import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import {
  Cell,
  Pie,
  Legend as ReLegend,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CustomTooltip, Legend } from '../Components';
import { chartHeight } from '../helpers';
import { ChartProps } from './types';

const renderLegend = (value: string) => {
  return <Legend value={value} />;
};

export const PieChart = ({
  table,
  xColumnName,
  yColumnName,
  colorScheme,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const colors = (isDarkTheme
    ? scheme?.dark_mode_colors
    : scheme?.light_mode_colors) || ['red'];
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
      <RePieChart>
        <Tooltip content={<CustomTooltip />} />
        <Pie
          legendType="circle"
          data={table}
          dataKey={yColumnName}
          nameKey={xColumnName}
          cx="50%"
          cy="50%"
          outerRadius={125}
          fill={colors[0].hex}
          stroke={cssVar('backgroundSubdued')}
          strokeWidth="3"
        >
          {table.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={colors[index % colors.length].hex}
            />
          ))}
        </Pie>
        <ReLegend
          wrapperStyle={{ left: 50 }}
          align="left"
          iconSize={10}
          formatter={renderLegend}
        />
      </RePieChart>
    </ResponsiveContainer>
  );
};
