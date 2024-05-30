import { CSSObject } from '@emotion/react';
import { p10Regular } from 'libs/ui/src/primitives';
import { CSSProperties } from 'react';

const keys = [
  'color',
  'fontFamily',
  'fontSize',
  'fontStyle',
  'fontWeight',
  'letterSpacing',
  'fontFeatureSettings',
  'lineHeight',
] as const;

type FontStyleKeys = typeof keys[number];

type ChartAxisFontStyles = {
  [key in FontStyleKeys]: string;
};

function convertFontToRechartsStyle(emotionStyle: CSSObject): CSSProperties {
  const rechartsStyle: Partial<ChartAxisFontStyles> = {};

  keys.forEach((key) => {
    const value = emotionStyle[key];
    if (value) {
      if (key === 'lineHeight' && typeof value === 'number') {
        rechartsStyle[key] = value.toString();
      } else {
        if (typeof value !== 'string') {
          return;
        }
        rechartsStyle[key] = typeof value === 'number' ? `${value}px` : value;
      }
    }
  });

  return rechartsStyle as CSSProperties;
}

export const chartAxisFontStyles = convertFontToRechartsStyle(p10Regular);
export const noDataChartStyles = {
  ...chartAxisFontStyles,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
  height: '100%',
  fontSize: '16px',
};
