import { css } from '@emotion/react';
import { FC } from 'react';
import { BackButton } from '../../atoms';
import { PadPath } from '../../molecules';
import { PadSharingPopUp, PadUsers } from '../../organisms';
import { PadUser } from '../../organisms/PadUsers/PadUsers';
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

export interface PadTopbarProps {
  workspaceName: string;
  padName: string;
  workspaceOnClick?: () => void;
  users: PadUser[];
  isAdmin: boolean;
  link: string;
  shareToggleOnClick?: () => void;
}

export const PadTopbar = ({
  workspaceName,
  padName,
  workspaceOnClick = noop,
  users,
  isAdmin,
  shareToggleOnClick = noop,
  link,
}: PadTopbarProps): ReturnType<FC> => {
  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton onClick={workspaceOnClick} disable={!isAdmin} />
        <PadPath
          workspaceName={workspaceName}
          padName={padName}
          workspaceOnClick={workspaceOnClick}
          isAdmin={isAdmin}
        />
      </div>

      {/* Right side */}
      <div css={topbarSideStyles}>
        <PadUsers users={users} />
        {isAdmin && (
          <div data-testid="pop-up">
            <PadSharingPopUp
              shareToggleOnClick={shareToggleOnClick}
              link={link}
            />
          </div>
        )}
      </div>
    </div>
  );
};
