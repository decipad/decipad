import {
  offBlack,
  offWhite,
  transparency,
  weakOpacity,
} from 'libs/ui/src/primitives';
import { ReactNode } from 'react';
import { PieLegend } from '../Components';
import { PieLegendProps } from '../Components/types';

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
  top: 1,
  right: 1,
  bottom: 1,
  left: 1,
};

export const tooltipLineColor = (isDarkTheme: boolean) =>
  transparency(isDarkTheme ? offWhite : offBlack, weakOpacity).rgba;

export const chartHeight = 365;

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

export const renderPieLegend = (opts: PieLegendProps): ReactNode => {
  return <PieLegend {...opts} />;
};
