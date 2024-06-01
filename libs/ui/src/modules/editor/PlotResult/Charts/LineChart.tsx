import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo } from 'react';
import {
  Area,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { CustomToolTripProps, CustomTooltip } from '../Components';
import { horizontalAxis, verticalAxis } from '../Components/axis';
import { renderGrid } from '../Components/grid';
import { plotBorder } from '../Components/styles';
import {
  chartHeight,
  defaultChartMargins,
  formatNumbersForCharts,
  renderPieLegend,
} from '../helpers';
import { LineChartProps } from './types';

const renderLineTooltipWithData =
  (_: { yColumnNames: string[] }) => (opts: Partial<CustomToolTripProps>) => {
    return <CustomTooltip type={'Line'} {...opts} />;
  };

const renderLabel = (props) => {
  const { x, y, value, index } = props;
  if (!value || x === undefined || y === undefined || index === undefined) {
    return;
  }
  console.log(props);
  const prettyValue = formatNumbersForCharts(value);
  const fontSize = 12;
  const padding = 5;
  const borderRadius = 6;
  const shouldShow = index % 2 === 0;

  if (!shouldShow) {
    return;
  }

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  let textWidth = 100;
  if (context) {
    context.font = `${fontSize}px Arial`;
    textWidth = context.measureText(prettyValue).width;
  }

  const rectWidth = textWidth + padding * 2;
  const rectHeight = fontSize + padding;

  return (
    <g>
      <rect
        x={x - rectWidth / 2}
        y={-5 + y - rectHeight / 2 - padding / 2}
        width={rectWidth}
        height={rectHeight}
        fill={plotBorder}
        fillOpacity={0.5}
        rx={borderRadius}
        ry={borderRadius}
      />
      <text
        x={x}
        y={y}
        dy={-4}
        fill="black"
        fontSize={fontSize}
        textAnchor="middle"
      >
        {prettyValue} x:{Math.round(x)} y:{Math.round(y)}
      </text>
    </g>
  );
};

export const LineChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  grid = true,
  startFromZero = true,
  showDataLabel = false,
}: LineChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const renderTooltip = useMemo(
    () => renderLineTooltipWithData({ yColumnNames }),
    [yColumnNames]
  );

  const xyAxis = useMemo(
    () => horizontalAxis({ startFromZero, xColumnName }),
    [startFromZero, xColumnName]
  );

  const yxAxis = useMemo(
    () => verticalAxis({ startFromZero, xColumnName }),
    [startFromZero, xColumnName]
  );
  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer width={'100%'} height={chartHeight}>
      <ComposedChart
        data={table}
        margin={defaultChartMargins}
        layout={orientation}
      >
        <defs>
          <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor={colors[0].hex}
              stopOpacity="0.1"
            ></stop>
            <stop offset="95%" stopColor={plotBorder} stopOpacity="0.1"></stop>
          </linearGradient>
        </defs>

        {grid && renderGrid()}
        <Tooltip content={renderTooltip} />
        {yColumnNames?.map((columnName, i) => {
          const currentColor = colors[i % colors.length].hex;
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
              label={showDataLabel ? renderLabel : undefined}
              dot={false}
            />
          );
        })}
        {yColumnNames?.length === 1 && (
          <Area
            type="monotone"
            dataKey={yColumnNames[0]}
            stroke={'none'}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorGradient)"
          />
        )}
        {orientation === 'horizontal' ? xyAxis : yxAxis}
        {yColumnNames && yColumnNames.length > 1 && (
          <Legend content={renderPieLegend} />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
