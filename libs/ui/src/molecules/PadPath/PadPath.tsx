import { css } from '@emotion/react';
import { FC } from 'react';
import { Slash } from '../../icons';
import { cssVar, p15Medium } from '../../primitives';
import { noop } from '../../utils';

const workspaceNameStyles = css(p15Medium, {
  marginLeft: '0.5rem',
  color: cssVar('weakTextColor'),
});

const padNameStyles = css(p15Medium, {
  color: cssVar('currentTextColor'),
});

const iconStyles = css({
  width: '12px',
  height: '12px',
  display: 'inline-block',
  marginBottom: '6px',
});

export interface PadPathProps {
  workspaceName: string;
  padName: string;
  workspaceOnClick?: () => void;
}

export const PadPath = ({
  workspaceName,
  padName,
  workspaceOnClick = noop,
}: PadPathProps): ReturnType<FC> => {
  return (
    <div css={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <button
        css={workspaceNameStyles}
        onClick={(e) => {
          e.preventDefault();
          workspaceOnClick();
        }}
      >
        {workspaceName}
      </button>
      <div css={iconStyles}>
        <Slash />
      </div>
      <h2 css={padNameStyles}>{padName}</h2>
    </div>
  );
};
