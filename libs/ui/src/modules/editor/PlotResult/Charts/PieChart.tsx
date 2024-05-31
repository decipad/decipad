/* eslint-disable decipad/css-prop-named-variable */
import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  colorSchemes,
  cssVar,
  normalOpacity,
  offWhite,
  p10Bold,
  p10Regular,
  transparency,
} from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart as RePieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { PieSectorDataItem } from 'recharts/types/polar/Pie';
import { CustomTooltip, type CustomToolTripProps } from '../Components';
import { chartHeight, prettyPercentage, renderPieLegend } from '../helpers';
import { PieChartProps } from './types';

const RADIAN = Math.PI / 180;
const renderLabel =
  (total: number) =>
  ({
    value,
    name,
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
  }: PieSectorDataItem) => {
    if (
      !value ||
      innerRadius === undefined ||
      outerRadius === undefined ||
      cx === undefined ||
      cy === undefined ||
      midAngle === undefined
    ) {
      return;
    }

    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const percentage = prettyPercentage({ value, total });

    const foreignObjectWidth = 50;
    const foreignObjectHeight = 30;
    const foreignObjectX = x - foreignObjectWidth / 2;
    const foreignObjectY = y - foreignObjectHeight / 2;

    return (
      <>
        <foreignObject
          x={foreignObjectX}
          y={foreignObjectY}
          width={foreignObjectWidth}
          height={foreignObjectHeight}
        >
          <div
            css={css({
              padding: 2,
              textAlign: 'center',
              backgroundColor: transparency(offWhite, normalOpacity).rgba,
              borderRadius: 6,
            })}
          >
            <div
              css={css(p10Bold, {
                color: cssVar('textHeavy'),
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              })}
            >
              {name}
            </div>
            <div css={css(p10Regular, { color: cssVar('textDefault') })}>
              {percentage}
            </div>
          </div>
        </foreignObject>
      </>
    );
  };

const renderPieTooltipWithData =
  ({ total, yColumnName }: { total: number; yColumnName: string }) =>
  (opts: Partial<CustomToolTripProps>) => {
    return (
      <CustomTooltip type={'Pie'} {...opts} label={yColumnName} total={total} />
    );
  };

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
        <CartesianGrid
          stroke={cssVar('borderSubdued')}
          horizontal={true}
          vertical={true}
          strokeDasharray="3 3"
        />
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
