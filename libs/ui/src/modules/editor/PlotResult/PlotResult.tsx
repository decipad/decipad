import { PlotDefaultColorScheme } from '@decipad/editor-types';
import { FC, useCallback, useRef } from 'react';
import { Download } from '../../../icons';
import { TextAndIconButton } from '../../../shared';
import { hideOnPrint } from '../../../styles/editor-layout';
import {
  AreaChart,
  BarChart,
  LineChart,
  PieChart,
  ScatterChart,
} from './Charts';
import { PlotResultProps } from './PlotResult.types';
import { handleExportSVG } from './helpers';

export const PlotResult = ({
  data,
  colorColumnName,
  markType,
  sizeColumnName,
  thetaColumnName,
  xColumnName,
  yColumnName,
  labelColumnName,
  orientation,
  grid,
  startFromZero,
  otherColumnNames,
  barVariant,
  lineVariant,
  colorScheme = PlotDefaultColorScheme,
}: PlotResultProps): ReturnType<FC> => {
  const chartRef = useRef<HTMLDivElement>(null);
  const handleSvg = useCallback(() => handleExportSVG(chartRef), [chartRef]);

  let chart;
  switch (markType) {
    case 'arc':
      chart = (
        <PieChart
          table={data.table}
          xColumnName={colorColumnName}
          yColumnName={thetaColumnName}
          colorScheme={colorScheme}
        />
      );
      break;
    case 'line':
      if (lineVariant === 'area') {
        chart = (
          <AreaChart
            table={data.table}
            xColumnName={xColumnName}
            yColumnName={yColumnName}
            orientation={orientation}
            otherColumnNames={otherColumnNames}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            lineVariant={lineVariant}
          />
        );
      } else if (lineVariant === 'area100') {
        chart = (
          <AreaChart
            table={data.table}
            xColumnName={xColumnName}
            yColumnName={yColumnName}
            orientation={orientation}
            otherColumnNames={otherColumnNames}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            lineVariant={lineVariant}
            stackOffset="expand"
          />
        );
      } else {
        chart = (
          <LineChart
            table={data.table}
            xColumnName={xColumnName}
            yColumnName={yColumnName}
            orientation={orientation}
            otherColumnNames={otherColumnNames}
            colorScheme={colorScheme}
            grid={grid}
            startFromZero={startFromZero}
            lineVariant={lineVariant}
          />
        );
      }

      break;
    case 'point':
    case 'circle':
    case 'tick':
    case 'square':
      chart = (
        <ScatterChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnName={yColumnName}
          orientation={orientation}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          labelColumnName={labelColumnName}
          markType={markType}
          sizeColumnName={sizeColumnName}
        />
      );
      break;
    case 'area':
      chart = (
        <AreaChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnName={yColumnName}
          orientation={orientation}
          otherColumnNames={otherColumnNames}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          lineVariant={lineVariant}
        />
      );
      break;
    case 'bar':
      chart = (
        <BarChart
          table={data.table}
          xColumnName={xColumnName}
          yColumnName={yColumnName}
          orientation={orientation}
          otherColumnNames={otherColumnNames}
          colorScheme={colorScheme}
          grid={grid}
          startFromZero={startFromZero}
          barVariant={barVariant}
        />
      );
      break;
  }

  return (
    <>
      <div ref={chartRef}>
        {chart}
        <button css={hideOnPrint} onClick={handleSvg}>
          <TextAndIconButton text="Download chart" iconPosition="left">
            <Download />
          </TextAndIconButton>
        </button>
      </div>
    </>
  );
};
