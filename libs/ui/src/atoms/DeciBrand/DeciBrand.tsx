import { css } from '@emotion/react';
import { FC } from 'react';
import { Brand } from '../../icons';
import { cssVar, setCssVar } from '../../primitives';

const wrapperStyles = css({
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  width: '60px',
  height: '60px',
  padding: '12px',
  borderRadius: '6px',
  background:
    'linear-gradient(145.97deg, #C1FA6B 10.08%, rgba(207, 253, 136, 0.8) 75.32%, #AFF548 94.81%)',
});

export const DeciBrand = (): ReturnType<FC> => {
  return (
    <div css={wrapperStyles}>
      <Brand />
    </div>
  );
};
