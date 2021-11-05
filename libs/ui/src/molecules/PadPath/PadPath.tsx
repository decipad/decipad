import { css } from '@emotion/react';
import { FC } from 'react';
import { Slash } from '../../icons';
import { cssVar, p15Medium, setCssVar } from '../../primitives';
import { noop } from '../../utils';

const workspaceNameStyles = css(p15Medium, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
  marginLeft: '0.5rem',
});

const nonLinkWorkspaceStyles = css({
  cursor: 'initial',
});

const padNameStyles = css(p15Medium, {
  color: cssVar('currentTextColor'),
  cursor: 'default',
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
  isAdmin?: boolean;
}

export const PadPath = ({
  workspaceName,
  padName,
  workspaceOnClick = noop,
  isAdmin = true,
}: PadPathProps): ReturnType<FC> => {
  return (
    <div css={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <button
        css={[workspaceNameStyles, !isAdmin && nonLinkWorkspaceStyles]}
        onClick={(e) => {
          e.preventDefault();
          isAdmin && workspaceOnClick();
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
