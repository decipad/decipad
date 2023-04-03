import { LoadingIndicator } from '@decipad/ui';
import { FC } from 'react';
import type { NotificationCardShortProps } from './NotificationsWrapper';

export const NotificationsLoading: FC<NotificationCardShortProps> = () => {
  return (
    <span
      style={{
        margin: 'auto',
        width: '28px',
        height: '32px',
      }}
    >
      <LoadingIndicator />
    </span>
  );
};
