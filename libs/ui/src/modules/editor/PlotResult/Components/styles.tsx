import { css } from '@emotion/react';
import {
  cssVar,
  grey500,
  p14Bold,
  p14Regular,
  transparency,
} from 'libs/ui/src/primitives';

const shadow1 = transparency(grey500, 0.02).rgba;
const shadow2 = transparency(grey500, 0.08).rgba;

export const chartToolTipStyle = {
  padding: 10,
  backgroundColor: cssVar('backgroundAccent'),
  boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '8px',
};

export const seriesContainerStyle = css`
  margin-bottom: 5px;
`;

export const seriesLabelStyle = css(p14Regular, {
  display: 'flex',
  justifyContent: 'space-between',
});

export const nameValueContainerStyle = css`
  display: flex;
  align-items: left;
  flex-grow: 1;
  margin-left: 8px;
`;

export const nameStyle = css`
  margin-left: 8px;
  flex-grow: 1;
`;

export const circleStyle = (color: string) => css`
  align-self: center;
  width: 8px;
  height: 8px;
  background-color: ${color};
  border-radius: 50%;
`;

export const valueStyle = [p14Bold, { marginLeft: 50 }];
