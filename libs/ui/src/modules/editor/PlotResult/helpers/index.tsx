import {
  offBlack,
  offWhite,
  transparency,
  weakOpacity,
} from 'libs/ui/src/primitives';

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
  return value.toString();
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
