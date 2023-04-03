import { LoadingIndicator } from '@decipad/ui';
import { css } from '@emotion/react';
import { FC } from 'react';
import type { NotificationCardShortProps } from './NotificationsWrapper';

const loadingWrapperStyles = {
  margin: 'auto',
  width: '28px',
  height: '32px',
};
export const NotificationsLoading: FC<NotificationCardShortProps> = () => {
  return (
    <span css={css(loadingWrapperStyles)}>
      <LoadingIndicator />
    </span>
  );
};
