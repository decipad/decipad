import { poweredBy } from 'libs/ui/src/images';
import {
  offBlack,
  offWhite,
  transparency,
  weakOpacity,
} from 'libs/ui/src/primitives';
import { RefObject } from 'react';

export const domainPadded = ([dataMin, dataMax]: [number, number]): [
  number,
  number
] => {
  const padding = (+dataMax - +dataMin) * 0.05;
  return [Math.floor(+dataMin - padding), Math.ceil(+dataMax + padding)];
};

export const formatNumbersForCharts = (value: number) => {
  if (typeof value === 'number' && Math.abs(value) > 10000) {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short',
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
};

export const defaultChartMargins = {
  top: 10,
  right: 10,
  bottom: -10,
  left: -20,
};

export const tooltipLineColor = (isDarkTheme: boolean) =>
  transparency(isDarkTheme ? offWhite : offBlack, weakOpacity).rgba;

export const chartHeight = 365;

export const handleExportSVG = (chartRef: RefObject<HTMLDivElement>) => {
  if (chartRef.current) {
    const svg = chartRef.current.querySelector('svg');
    if (svg) {
      // eslint-disable-next-line no-bitwise
      const uuid = (~~(Math.random() * 1e9)).toString(36);
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svg);

      const svgBlob = new Blob([svgString], {
        type: 'image/svg+xml;charset=utf-8',
      });
      const url = URL.createObjectURL(svgBlob);

      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const width = svg.clientWidth;
        const height = svg.clientHeight;
        const scaleFactor = 4;
        canvas.width = width * scaleFactor;
        canvas.height = height * scaleFactor;
        const context = canvas.getContext('2d');

        if (!context) {
          return;
        }

        context.scale(scaleFactor, scaleFactor);

        context.fillStyle = 'white';
        context.fillRect(0, 0, width, height);

        context.drawImage(image, 0, 0, svg.clientWidth, svg.clientHeight);

        const logo = new Image();

        logo.onload = () => {
          const logoPadding = 20;
          const logoWidth = canvas.width / scaleFactor;
          const logoHeight = (logo.height / logo.width) * logoWidth;
          const logoX = width - logoWidth / scaleFactor - logoPadding;
          const logoY = logoPadding;

          context.drawImage(
            logo,
            logoX,
            logoY,
            logoWidth / scaleFactor,
            logoHeight / scaleFactor
          );

          const pngImage = canvas.toDataURL('image/png');
          const a = document.createElement('a');
          a.download = `decipad-${uuid}-${scaleFactor}x.png`;
          a.href = pngImage;
          a.click();

          URL.revokeObjectURL(url);
        };

        logo.src = poweredBy;
      };
      image.src = url;
    }
  }
};

export const prettyPercentage = ({
  value,
  total,
}: {
  value: number;
  total: number;
}): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / total);
};
