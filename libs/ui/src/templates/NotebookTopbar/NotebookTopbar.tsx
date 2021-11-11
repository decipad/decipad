import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { BackButton } from '../../atoms';
import { NotebookPath } from '../../molecules';
import { NotebookSharingPopUp, NotebookUsers } from '../../organisms';
import { noop } from '../../utils';

const topbarWrapperStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
});

const topbarSideStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
});

export interface NotebookTopbarProps {
  workspaceName: string;
  notebookName: string;
  workspaceOnClick?: () => void;
  users: ComponentProps<typeof NotebookUsers>['users'];
  isAdmin: boolean;
  link: string;
  shareToggleOnClick?: () => void;
}

export const NotebookTopbar = ({
  workspaceName,
  notebookName,
  workspaceOnClick = noop,
  users,
  isAdmin,
  shareToggleOnClick = noop,
  link,
}: NotebookTopbarProps): ReturnType<FC> => {
  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton onClick={workspaceOnClick} disable={!isAdmin} />
        <NotebookPath
          workspaceName={workspaceName}
          notebookName={notebookName}
          workspaceOnClick={workspaceOnClick}
          isAdmin={isAdmin}
        />
      </div>

      {/* Right side */}
      <div css={topbarSideStyles}>
        <NotebookUsers users={users} />
        {isAdmin && (
          <div data-testid="pop-up">
            <NotebookSharingPopUp
              shareToggleOnClick={shareToggleOnClick}
              link={link}
            />
          </div>
        )}
      </div>
    </div>
  );
};
