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

export const PadTopbar = (): ReturnType<FC> => {
  return (
    <div css={topbarWrapperStyles}>
      {/* Left side */}
      <div css={topbarSideStyles}>
        <BackButton />
        <PadPath workspaceName="John's Workspace" padName="Use of funds" />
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
