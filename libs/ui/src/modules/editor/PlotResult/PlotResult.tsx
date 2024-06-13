import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { FC } from 'react';
import {
  AreaChart,
  BarChart,
  ComboChart,
  FunnelChart,
  LineChart,
  NoDataChart,
  PieChart,
  RadarChart,
  ScatterChart,
} from './Charts';

import { PlotResultProps } from './PlotResult.types';

export const PlotResult = ({
  data,
  markType,
  sizeColumnName,
  xColumnName,
  labelColumnName,
  orientation,
  grid,
  startFromZero,
  groupByX,
  yColumnNames,
  yColumnChartTypes,
  barVariant,
  lineVariant,
  arcVariant,
  showDataLabel,
  colorScheme = PlotDefaultColorScheme,
}: PlotResultProps): ReturnType<FC> => {
  if (
    !xColumnName ||
    !Array.isArray(yColumnNames) ||
    yColumnNames.length === 0 ||
    !data
  ) {
    return <NoDataChart />;
  }

  let chart = <></>;
  switch (markType) {
    case 'radar':
      chart = (
        <RadarChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          colorScheme={colorScheme}
          grid={grid}
        />
      );
      break;
    case 'funnel':
      chart = (
        <FunnelChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          orientation={orientation}
          colorScheme={colorScheme}
          showDataLabel={showDataLabel}
        />
      );
      break;
    case 'arc':
      chart = (
        <PieChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          colorScheme={colorScheme}
          groupByX={groupByX}
          arcVariant={arcVariant || 'simple'}
          showDataLabel={showDataLabel || false}
        />
      );
      break;
    case 'line':
      if (lineVariant === 'area') {
        chart = (
          <AreaChart
            table={data.table}
            xColumnName={xColumnName}
            orientation={orientation}
            yColumnNames={yColumnNames}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            groupByX={groupByX}
            lineVariant={lineVariant}
            showDataLabel={showDataLabel}
            stackOffset="none"
          />
        );
      } else if (lineVariant === 'area100') {
        chart = (
          <AreaChart
            table={data.table}
            xColumnName={xColumnName}
            yColumnNames={yColumnNames}
            orientation={orientation}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            lineVariant={lineVariant}
            groupByX={groupByX}
            showDataLabel={showDataLabel}
            stackOffset="expand"
          />
        );
      } else {
        chart = (
          <LineChart
            table={data.table}
            xColumnName={xColumnName}
            yColumnNames={yColumnNames}
            orientation={orientation}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            groupByX={groupByX}
            showDataLabel={showDataLabel || false}
          />
        );
      }

      break;
    case 'combo':
      chart = (
        <ComboChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          yColumnChartType={yColumnChartTypes}
          orientation={orientation}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          groupByX={groupByX}
          showDataLabel={showDataLabel || false}
        />
      );
      break;
    case 'point':
      chart = (
        <ScatterChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          orientation={orientation}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          labelColumnName={labelColumnName}
          sizeColumnName={sizeColumnName}
          showDataLabel={showDataLabel || false}
        />
      );
      break;
    case 'area':
      chart = (
        <AreaChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          orientation={orientation}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          groupByX={groupByX}
          showDataLabel={showDataLabel}
          lineVariant={'area'}
        />
      );
      break;
    case 'bar':
      chart = (
        <BarChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnNames={yColumnNames}
          orientation={orientation}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          showDataLabel={showDataLabel}
          groupByX={groupByX}
          barVariant={barVariant}
        />
      );
      break;
  }

  return chart;
};
