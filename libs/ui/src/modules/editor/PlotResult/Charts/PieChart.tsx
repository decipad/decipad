import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  Cell,
  Legend,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { renderGrid } from '../Components/grid';
import {
  chartHeight,
  renderPieLabel,
  renderPieLegend,
  renderPieTooltipWithData,
} from '../helpers';
import { PieChartProps } from './types';

export const PieChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  arcVariant = 'simple',
  showDataLabel = false,
}: PieChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const yColumnName = useMemo(() => yColumnNames[0], [yColumnNames]);
  const scheme = colorSchemes[colorScheme];
  const total = useMemo(() => {
    return table.reduce((acc, item) => acc + item[yColumnName], 0);
  }, [table, yColumnName]);
  const renderTooltip = renderPieTooltipWithData({ total, yColumnName });
  const renderLabelWithTotal = renderPieLabel(total);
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
        {renderGrid('pie-chart-1')}
        <Tooltip content={renderTooltip} />
        <Pie
          legendType="circle"
          data={table}
          dataKey={yColumnName}
          nameKey={xColumnName}
          cx="50%"
          cy="50%"
          outerRadius={125}
          labelLine={false}
          label={showDataLabel ? renderLabelWithTotal : undefined}
          innerRadius={arcVariant === 'donut' ? 60 : undefined}
          fill={colors[0]?.hex}
        >
          {table.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={colors[index % colors.length].hex}
            />
          ))}
        </Pie>
        <Legend content={renderPieLegend} />
      </RePieChart>
    </ResponsiveContainer>
  );
};
