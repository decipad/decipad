import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes, cssVar } from 'libs/ui/src/primitives';
import { useMemo, useState } from 'react';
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
import { plotBorder, plotTextColor } from '../Components/styles';
import {
  chartHeight,
  defaultChartMargins,
  formatNumbersForCharts,
  renderPieLegend,
  tooltipLineColor,
} from '../helpers';
import { LineChartProps } from './types';

const renderLineTooltipWithData =
  (_: { yColumnNames: string[] }) => (opts: Partial<CustomToolTripProps>) => {
    return <CustomTooltip type={'Line'} {...opts} />;
  };

const renderLabel = ({ width, height }: { width: number; height: number }) => {
  return (props) => {
    const { x, y, value, index } = props;
    if (!value || x === undefined || y === undefined || index === undefined) {
      return;
    }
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

    // Boundary checks
    let adjustedX = x;
    let adjustedY = y;

    if (x - rectWidth < 0 || y - rectHeight < 0) {
      return; // dont render close to axis
    }

    if (x + rectWidth / 2 > width) {
      adjustedX = width - padding - rectWidth / 2;
    }

    if (y + rectHeight / 2 + padding / 2 > height) {
      adjustedY = height - rectHeight / 2 - padding;
    }

    const rectX1 = adjustedX - rectWidth / 2;
    const rectY1 = -5 + adjustedY - rectHeight / 2 - padding / 2;

    return (
      <g>
        <rect
          x={rectX1}
          y={rectY1}
          width={rectWidth}
          height={rectHeight}
          fill={plotBorder}
          fillOpacity={0.5}
          rx={borderRadius}
          ry={borderRadius}
        />
        <text
          x={adjustedX}
          y={adjustedY}
          dy={-4}
          fill={plotTextColor}
          fontSize={fontSize}
          textAnchor="middle"
        >
          {prettyValue}
        </text>
      </g>
    );
  };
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
  const [chartDimensions, setChartDimensions] = useState({
    width: 0,
    height: 0,
  });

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
  const renderLabelForLine = useMemo(
    () => renderLabel(chartDimensions),
    [chartDimensions]
  );

  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  return (
    <ResponsiveContainer
      width={'100%'}
      height={chartHeight}
      onResize={(width, height) => {
        if (width && height) {
          setChartDimensions({
            width,
            height,
          });
        }
      }}
    >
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
        <Tooltip
          content={renderTooltip}
          cursor={{
            stroke: tooltipLineColor(isDarkTheme),
            strokeWidth: 1,
            strokeDasharray: '3 3',
          }}
        />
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
              label={showDataLabel ? renderLabelForLine : undefined}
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
