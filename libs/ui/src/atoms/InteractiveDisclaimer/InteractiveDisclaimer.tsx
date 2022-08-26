import { FC } from 'react';
import { brand100, brand900 } from '../../primitives';

export interface InteractiveDisclaimerProps {}

export const InteractiveDisclaimer = (): ReturnType<FC> => {
  return (
    <div css={{ display: 'flex', alignItems: 'center' }}>
      <p
        css={{
          backgroundColor: brand100.rgb,
          color: brand900.rgb,
          paddingLeft: 4,
          paddingRight: 4,
        }}
      >
        Interactive Notebook
      </p>
      👋
    </div>
  );
};
