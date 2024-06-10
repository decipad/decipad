import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from 'libs/ui/src/primitives';
import { useCallback, useMemo, useState } from 'react';
import {
  Area,
  Bar,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { horizontalAxis, verticalAxis } from '../Components/axis';
import { renderGrid } from '../Components/grid';
import {
  calculateGrowth,
  chartHeight,
  defaultChartMargins,
  renderFunnelLabel,
  renderLineTooltipWithData,
  renderShapeLabel,
} from '../helpers';
import { roundedEndsHorizontal, roundedEndsVertical } from './BarChart';
import { tooltipCursorStyle } from './styles';
import { FunnelChartProps } from './types';

const barCategoryGap = 40;

export const FunnelChart = ({
  table,
  xColumnName,
  yColumnNames,
  colorScheme,
  orientation = 'horizontal',
  grid = true,
  showDataLabel = false,
}: FunnelChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const [chartDimensions, setChartDimensions] = useState({
    width: 0,
    height: 0,
  });
  const tableWithGrowth = useMemo(
    () => calculateGrowth({ table, yColumnNames }),
    [table, yColumnNames]
  );

  const renderTooltip = useMemo(
    () =>
      renderLineTooltipWithData({ xColumnName, yColumnNames, tableWithGrowth }),
    [xColumnName, yColumnNames, tableWithGrowth]
  );

  const xyAxis = useMemo(
    () => horizontalAxis({ xColumnName, startFromZero: true, groupByX: false }),
    [xColumnName]
  );

  const yxAxis = useMemo(
    () => verticalAxis({ startFromZero: true, groupByX: false, xColumnName }),
    [xColumnName]
  );

  const maxAbsoluteValue = useMemo(() => {
    return yColumnNames.reduce((maxAcc, columnName) => {
      const columnMax = table.reduce(
        (max, item) => Math.max(max, Math.abs(item[columnName])),
        -Infinity
      );
      return Math.max(maxAcc, columnMax);
    }, -Infinity);
  }, [table, yColumnNames]);

  const localMaxForColumn = useMemo(() => {
    return yColumnNames.map((columnName) => {
      const columnMax = table.reduce(
        (max, item) => Math.max(max, Math.abs(item[columnName])),
        -Infinity
      );

      return columnMax === -Infinity ? undefined : columnMax;
    });
  }, [table, yColumnNames]);

  const uniqueValueCount = useMemo(() => {
    if (!xColumnName) return 0;
    const uniqueValues = new Set(table.map((item) => item[xColumnName]));
    return uniqueValues.size;
  }, [table, xColumnName]);

  const renderBarLabel = useMemo(
    () =>
      renderShapeLabel({
        orientation,
        barVariant: 'grouped',
        referenceValue: maxAbsoluteValue,
      }),
    [maxAbsoluteValue, orientation]
  );

  const renderLabelForFunnel = useCallback(
    (index: number) =>
      renderFunnelLabel({
        orientation,
        barCategoryGap:
          orientation === 'horizontal' ? barCategoryGap : barCategoryGap / 2,
        nrBars: uniqueValueCount,
        localMax: localMaxForColumn[index],
        ...chartDimensions,
      }),
    [chartDimensions, localMaxForColumn, orientation, uniqueValueCount]
  );

  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;

  const radiusFor = (): [number, number, number, number] =>
    orientation === 'horizontal' ? roundedEndsHorizontal : roundedEndsVertical;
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
        barCategoryGap={
          orientation === 'horizontal' ? barCategoryGap : barCategoryGap / 2
        }
      >
        {grid && renderGrid('combo-chart')}
        <Tooltip
          content={renderTooltip}
          cursor={tooltipCursorStyle(isDarkTheme)}
        />
        {yColumnNames?.map((columnName, i) => {
          const currentColor = colors[i % colors.length].hex;

          return (
            <>
              <Area
                key={`area-${columnName}-${i}`}
                dataKey={columnName}
                legendType="circle"
                type="stepBefore"
                fill={currentColor}
                stroke={currentColor}
                opacity={0.2}
                strokeWidth={0}
                label={showDataLabel ? renderLabelForFunnel(i) : undefined}
              />
              <Bar
                key={`bar-${columnName}-${i}`}
                dataKey={columnName}
                legendType="circle"
                fill={currentColor}
                radius={radiusFor()}
                label={showDataLabel ? renderBarLabel : undefined}
              />
            </>
          );
        })}

        {orientation === 'horizontal' ? xyAxis : yxAxis}
      </ComposedChart>
    </ResponsiveContainer>
  );
};
