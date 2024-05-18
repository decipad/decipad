import { css } from '@emotion/react';
import { cssVar, p10Bold } from 'libs/ui/src/primitives';
import React from 'react';

const lineChartLegendStyle = css(p10Bold, { color: cssVar('textDefault') });

interface LegendProps {
  readonly value: string;
}

export const Legend: React.FC<LegendProps> = ({ value }) => {
  return <span css={lineChartLegendStyle}>{value}</span>;
};
