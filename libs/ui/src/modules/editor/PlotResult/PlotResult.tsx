import { isFlagEnabled } from '@decipad/feature-flags';
import { FC, useRef } from 'react';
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

export const PlotResult = ({
  data,
  element,
}: PlotResultProps): ReturnType<FC> => {
  const chartRef = useRef<HTMLDivElement>(null);

  const handleExportPNG = () => {
    if (chartRef.current) {
      const canvas = chartRef.current.querySelector('canvas');
      if (canvas) {
        const image = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.download = 'DecipadChart.png';
        a.href = image;
        a.click();
      }
    }
  };
  const {
    colorColumnName,
    colorScheme,
    markType,
    sizeColumnName,
    thetaColumnName,
    title,
    xColumnName,
    yColumnName,
    y2ColumnName,
    labelColumnName,
    orientation,
    grid,
    startFromZero,
    otherColumnNames,
    barVariant,
    lineVariant,
  } = element;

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

        {isFlagEnabled('DOWNLOAD_CHART') && (
          <button css={hideOnPrint} onClick={handleExportPNG}>
            <TextAndIconButton text="Download chart" iconPosition="left">
              <Download />
            </TextAndIconButton>
          </button>
        )}
      </div>
    </>
  );
};
