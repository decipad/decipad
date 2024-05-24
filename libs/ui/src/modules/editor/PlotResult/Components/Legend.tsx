import { SerializedStyles, css } from '@emotion/react';
import { cssVar, p10Bold } from 'libs/ui/src/primitives';
import React from 'react';
import { nameValueContainerStyle } from './styles';

const lineChartLegendStyle = css(p10Bold, { color: cssVar('textDefault') });

interface LegendProps {
  readonly value: string;
  readonly iconStyle: SerializedStyles;
}

export const Legend: React.FC<LegendProps> = ({ value, iconStyle }) => {
  return (
    <div css={nameValueContainerStyle}>
      <span css={iconStyle}></span>
      <span css={lineChartLegendStyle}>{value}</span>
    </div>
  );
};
