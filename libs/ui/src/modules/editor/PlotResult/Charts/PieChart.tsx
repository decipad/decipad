import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  Cell,
  Legend,
  Pie,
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
import { chartHeight, prettyPercentage } from '../helpers';
import { ChartProps } from './types';

const renderLegend = (opts: PieLegendProps) => {
  return <PieLegend {...opts} />;
};

const RADIAN = Math.PI / 180;
const renderLabel = (total: number) => (opts) => {
  const { value, name, cx, cy, midAngle, innerRadius, outerRadius } = opts;
  console.log({
    value,
    name,
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    total,
  });

  if (!value) {
    return;
  }

  const radius = innerRadius + (outerRadius - innerRadius) * 0.4;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  const percentage = prettyPercentage({ value, total });

  return (
    <text
      x={x}
      y={y}
      fill={cssVar('textHeavy')}
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
    >
      <tspan>{name}</tspan>
      <tspan>{percentage}</tspan>
    </text>
  );
};

const renderTooltipWithData =
  (total: number, yColumnName: string) =>
  (opts: Partial<CustomToolTripProps>) => {
    return (
      <CustomTooltip type={'Pie'} {...opts} label={yColumnName} total={total} />
    );
  };

export const PieChart = ({
  table,
  xColumnName,
  yColumnName,
  colorScheme,
  arcVariant,
  showDataLabel,
}: ChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const scheme = colorSchemes[colorScheme];
  const total = useMemo(() => {
    return table.reduce((acc, item) => acc + item[yColumnName], 0);
  }, [table, yColumnName]);
  const renderTooltip = renderTooltipWithData(total, yColumnName);
  const renderLabelWithTotal = renderLabel(total);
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
        <Legend content={renderLegend} />
      </RePieChart>
    </ResponsiveContainer>
  );
};
