import { useThemeFromStore } from '@decipad/react-contexts';
import { colorSchemes } from 'libs/ui/src/primitives';
import { useMemo, useState } from 'react';
import {
  LabelList,
  ScatterChart as ReScatterChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { renderGrid } from '../Components/grid';
import {
  chartHeight,
  defaultChartMargins,
  domainPadded,
  formatNumbersForCharts,
  renderScatterLabel,
  renderScatterTooltip,
} from '../helpers';
import { chartAxisFontStyles, tooltipCursorStyle } from './styles';
import { ScatterChartProps } from './types';

export const ScatterChart = ({
  table,
  xColumnName,
  yColumnNames,
  labelColumnName,
  sizeColumnName,
  colorScheme,
  grid = true,
  startFromZero = true,
  orientation = 'horizontal',
  showDataLabel = false,
}: ScatterChartProps) => {
  const [isDarkTheme] = useThemeFromStore();
  const [chartDimensions, setChartDimensions] = useState({
    width: 0,
    height: 0,
  });
  const yColumnName = useMemo(() => yColumnNames[0], [yColumnNames]);
  const renderLabelForScatterTop = useMemo(
    () => renderScatterLabel({ ...chartDimensions, top: true }),
    [chartDimensions]
  );
  const renderLabelForScatterBottom = useMemo(
    () => renderScatterLabel({ ...chartDimensions, top: false }),
    [chartDimensions]
  );

  const scheme = colorSchemes[colorScheme];
  const colors = isDarkTheme
    ? scheme.dark_mode_colors
    : scheme.light_mode_colors;
  const dotColor = colors[0].hex;
  const renderTooltip = useMemo(
    () => renderScatterTooltip({ labelColumnName, dotColor }),
    [labelColumnName, dotColor]
  );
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
      <ReScatterChart margin={defaultChartMargins} layout={orientation}>
        {grid && renderGrid('line-scatter-1')}
        <Tooltip
          content={renderTooltip}
          cursor={tooltipCursorStyle(isDarkTheme)}
        />
        {orientation === 'horizontal' ? (
          <>
            <XAxis
              style={chartAxisFontStyles}
              dataKey={xColumnName}
              name={xColumnName}
              type={'number'}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatNumbersForCharts}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
            />
            <YAxis
              style={chartAxisFontStyles}
              type={'number'}
              dataKey={yColumnName}
              name={yColumnName}
              axisLine={false}
              tickLine={false}
              mirror={true}
              dy={-10}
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
            <YAxis
              style={chartAxisFontStyles}
              dataKey={xColumnName}
              name={xColumnName}
              type={'number'}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatNumbersForCharts}
              mirror={true}
              dy={-10}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
            />
            <XAxis
              style={chartAxisFontStyles}
              type={'number'}
              dataKey={yColumnName}
              axisLine={false}
              tickLine={false}
              name={yColumnName}
              domain={
                startFromZero
                  ? [0, 'auto']
                  : ([dataMin, dataMax]) => domainPadded([dataMin, dataMax])
              }
              tickFormatter={formatNumbersForCharts}
            />
          </>
        )}
        {sizeColumnName && <ZAxis type="number" dataKey={sizeColumnName} />}
        <Scatter
          name={`scatter`}
          data={table}
          fill={dotColor}
          shape={'circle'}
          legendType={'circle'}
        >
          {showDataLabel && [
            <LabelList
              dataKey={yColumnName}
              content={renderLabelForScatterTop}
            />,
            <LabelList
              dataKey={xColumnName}
              content={renderLabelForScatterBottom}
            />,
          ]}
        </Scatter>
      </ReScatterChart>
    </ResponsiveContainer>
  );
};
