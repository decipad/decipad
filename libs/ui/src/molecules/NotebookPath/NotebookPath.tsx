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

const notebookNameStyles = css(p15Medium, {
  color: cssVar('currentTextColor'),
  cursor: 'default',
});

const iconStyles = css({
  width: '12px',
  height: '12px',
  display: 'inline-block',
  marginBottom: '6px',
});

export interface NotebookPathProps {
  workspaceName: string;
  notebookName: string;
  workspaceOnClick?: () => void;
  isAdmin?: boolean;
}

export const NotebookPath = ({
  workspaceName,
  notebookName,
  workspaceOnClick = noop,
  isAdmin = true,
}: NotebookPathProps): ReturnType<FC> => {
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
      <h2 css={notebookNameStyles}>{notebookName}</h2>
    </div>
  );
};
