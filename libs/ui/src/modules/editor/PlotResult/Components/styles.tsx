import { css } from '@emotion/react';
import {
  cssVar,
  grey500,
  p14Regular,
  p24Medium,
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
  flexFlow: 'column',
  minWidth: '200px',
  padding: '5px 10px 2px 10px',
  gap: '5px',
  button: {
    padding: 0,
  },
});

export const nameValueContainerStyle = css`
  display: flex;
  flex-grow: 1;
`;

export const nameStyle = css({
  color: cssVar('textDefault'),
  marginLeft: 8,
  flexGrow: 1,
});

export const contextStyle = css({
  color: cssVar('textSubdued'),
});

export const circleStyle = (color: string) => css`
  align-self: center;
  width: 8px;
  height: 8px;
  background-color: ${color};
  border-radius: 50%;
`;

export const quarterCircleStyle = (color: string, size: number = 12) => css`
  align-self: center;
  width: ${size}px;
  height: ${size}px;
  background-color: ${color};
  border-top-left-radius: 0;
  border-top-right-radius: ${size}px;
  border-bottom-right-radius: 0;
  border-bottom-left-radius: 0;
`;

export const valueStyle = [p24Medium, { color: cssVar('textHeavy') }];

export const legendStyles = {
  display: 'flex',
  justifyContent: 'center',
  gap: 10,
};

export const tooltipLabelStyles = css(p14Regular, { paddingLeft: 10 });
