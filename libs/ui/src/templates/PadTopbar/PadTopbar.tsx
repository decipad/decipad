import { css } from '@emotion/react';
import { FC } from 'react';
import { BackButton } from '../../atoms';
import { PadPath } from '../../molecules';
import { PadSharingPopUp, PadUsers } from '../../organisms';
import { PadUser } from '../../organisms/PadUsers/PadUsers';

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

export interface User {
  user: {
    id: string;
    name: string;
  };
  permission: string;
}

export interface PadTopbarProps {
  workspaceName: string;
  padName: string;
  workspaceOnClick: () => void;
  users: PadUser[];
}

export const PadTopbar = ({
  workspaceName,
  padName,
  workspaceOnClick,
  users,
}: PadTopbarProps): ReturnType<FC> => {
  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton onClick={workspaceOnClick} />
        <PadPath
          workspaceName={workspaceName}
          padName={padName}
          workspaceOnClick={workspaceOnClick}
        />
      </div>

      {/* Right side */}
      <div css={topbarSideStyles}>
        <PadUsers users={users} />
        <PadSharingPopUp link="peanut-butter-jelly-time-peanut-" />
      </div>
    </div>
  );
};
