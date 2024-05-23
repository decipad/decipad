import { FC, useRef } from 'react';
import ReactDOMServer from 'react-dom/server';
import { Deci, Download } from '../../../icons';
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
  colorColumnName,
  colorScheme,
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
}: PlotResultProps): ReturnType<FC> => {
  const chartRef = useRef<HTMLDivElement>(null);

  const handleExportSVG = () => {
    if (chartRef.current) {
      const svg = chartRef.current.querySelector('svg');
      if (svg) {
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);

        const svgBlob = new Blob([svgString], {
          type: 'image/svg+xml;charset=utf-8',
        });
        const url = URL.createObjectURL(svgBlob);

        const image = new Image();
        image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = svg.clientWidth;
          canvas.height = svg.clientHeight;
          const context = canvas.getContext('2d');

          if (!context) {
            return;
          }

          context.drawImage(image, 0, 0);

          const deciSvgString = ReactDOMServer.renderToStaticMarkup(<Deci />);

          const encodedDeciSvgString =
            Buffer.from(deciSvgString).toString('base64');
          const logo = new Image();

          logo.onload = () => {
            const logoWidth = canvas.width / 9;
            const logoHeight = (logo.height / logo.width) * logoWidth;
            const logoX = canvas.width - logoWidth - 20;
            const logoY = canvas.height - logoHeight - 30;

            context.drawImage(logo, logoX, logoY, logoWidth, logoHeight);

            const pngImage = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.download = 'DecipadChart.png';
            a.href = pngImage;
            a.click();

            URL.revokeObjectURL(url);
          };

          logo.src = `data:image/svg+xml;base64, ${encodedDeciSvgString}`;
        };
        image.src = url;
      }
    }
  };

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
        <button css={hideOnPrint} onClick={handleExportSVG}>
          <TextAndIconButton text="Download chart" iconPosition="left">
            <Download />
          </TextAndIconButton>
        </button>
      </div>
    </>
  );
};
