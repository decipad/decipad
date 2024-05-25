import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  Cell,
  Pie,
  Legend as ReLegend,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  CustomTooltip,
  PieLegend,
  type CustomToolTripProps,
} from '../Components';
import { PieLegendProps } from '../Components/types';
import { chartHeight } from '../helpers';
import { ChartProps } from './types';

const renderLegend = (opts: PieLegendProps) => {
  return <PieLegend {...opts} />;
};

const renderTooltipWithData =
  (total: number) => (opts: Partial<CustomToolTripProps>) => {
    return <CustomTooltip type={'Pie'} {...opts} total={total} />;
  };

export const PieChart = ({
  table,
  xColumnName,
  yColumnName,
  colorScheme,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const total = useMemo(() => {
    return table.reduce((acc, item) => acc + item[yColumnName], 0);
  }, [table, yColumnName]);
  const renderTooltip = renderTooltipWithData(total);
  const supportLegacySchemes =
    scheme &&
    scheme.light_mode_colors != null &&
    scheme.dark_mode_colors != null
      ? scheme
      : colorSchemes[PlotDefaultColorScheme];
  const colors = isDarkTheme
    ? supportLegacySchemes.dark_mode_colors
    : supportLegacySchemes.light_mode_colors;

  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
      <RePieChart>
        <Tooltip content={renderTooltip} />
        <Pie
          legendType="circle"
          data={table}
          dataKey={yColumnName}
          nameKey={xColumnName}
          cx="50%"
          cy="50%"
          outerRadius={125}
          fill={colors[0]?.hex}
          stroke={cssVar('backgroundSubdued')}
          strokeWidth="3"
        >
          {table.map((_, index) => (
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
          content={renderLegend}
        />
      </RePieChart>
    </ResponsiveContainer>
  );
};
