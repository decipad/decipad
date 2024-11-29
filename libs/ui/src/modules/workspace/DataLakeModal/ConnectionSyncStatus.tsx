import { FC } from 'react';
import type { DataLakeDataConnection } from './ActiveDataLake';
import { p10Regular, p8Medium, p8Regular } from '../../../primitives/text';
import { Tooltip } from '../../../shared/atoms/Tooltip/Tooltip';
import { css } from '@emotion/react';
import { cssVar } from '../../../primitives';

const tooltipContentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
});

const errorMessageStyles = css([
  p10Regular,
  {
    color: 'white',
  },
]);

export const ConnectionSyncStatus: FC<
  NonNullable<DataLakeDataConnection['syncStatus']>
> = (syncStatus) => {
  const lastSyncDate = new Date(syncStatus.lastSyncStartedAt * 1000);
  return (
    <Tooltip trigger={<p css={p10Regular}>{syncStatus.status}</p>}>
      <div css={tooltipContentStyles}>
        <p>Status: {syncStatus.status}</p>
        <p>
          Last attempt: {lastSyncDate.toLocaleDateString()}{' '}
          {lastSyncDate.toLocaleTimeString()}
        </p>
        {syncStatus.failure && (
          <>
            <p>Failure from {syncStatus.failure.failureOrigin}:</p>
            <p css={errorMessageStyles}>{syncStatus.failure.message}</p>
          </>
        )}
      </div>
    </Tooltip>
  );
};
