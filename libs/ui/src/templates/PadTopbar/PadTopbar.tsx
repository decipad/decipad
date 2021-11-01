import { css } from '@emotion/react';
import { FC } from 'react';
import { BackButton } from '../../atoms';
import { PadPath } from '../../molecules';
import { PadSharingPopUp, PadUsers } from '../../organisms';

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
  workspaceOnClick: () => void;
}

export const PadTopbar = ({
  workspaceName,
  padName,
  workspaceOnClick,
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
        <PadUsers
          users={[
            { name: 'Doe John', permission: 'Viewer' },
            { name: 'John Doe', permission: 'Admin' },
          ]}
        />
        <PadSharingPopUp link="peanut-butter-jelly-time-peanut-" />
      </div>
    </div>
  );
};
