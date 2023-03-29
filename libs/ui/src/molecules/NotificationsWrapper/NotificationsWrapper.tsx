import { css } from '@emotion/react';
import { FC } from 'react';
import { Avatar } from '../../atoms';
import { ellipsis, p12Medium, p14Medium } from '../../primitives';
import { PermissionType } from '../../types';

const NotificationsCard: FC<NotificationCardProps> = ({ notification }) => {
  if (notification === undefined) {
    return null;
  }
  return (
    <div css={collaboratorStyles} key={notification.notificationInfo.id}>
      <div css={avatarStyles}>
        <Avatar
          name={notification.notificationInfo.title}
          email={notification.notificationInfo.email || ''}
        />
      </div>
      <div css={userDetailsStyles}>
        <div
          css={css(p14Medium, ellipsis)}
          title={notification.notificationInfo.title}
        >
          {notification.notificationInfo.title}
        </div>
        <div
          css={css(p12Medium, ellipsis)}
          title={notification.notificationInfo.email ?? undefined}
        >
          {notification.notificationInfo.timestamp?.toLocaleDateString(
            'en-US',
            {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            }
          )}
        </div>
      </div>
    </div>
  );
};

type NotificationsProps = {
  notifications?: Notification[] | null;
  onRemoveCollaborator?: (userId: string) => void;
  onChangePermission?: (userId: string, permission: PermissionType) => void;
};

type NotificationCardProps = {
  notification?: Notification;
};

const collaboratorStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  borderRadius: '6px',
  padding: '5px 5px',
  cursor: 'pointer',
  ':hover': {
    backgroundColor: '#eee',
  },
});

const avatarStyles = css({
  width: '28px',
  height: '28px',
});

const userDetailsStyles = css({
  flex: 1,
  minWidth: 0,
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '350px',
  overflowY: 'auto',
});

export interface Notification {
  notificationInfo: {
    id: string;
    title: string;
    email?: string | null;
    image?: string | null;
    body?: string | null;
    author?: string | null;
    timestamp: Date;
  };
  expiration?: Date;
}

export const NotificationsWrapper: FC<NotificationsProps> = ({
  notifications,
}) => {
  if (!notifications?.length) {
    return null;
  }
  const sortedNotifications = notifications.sort((a, b) => {
    const dateA = new Date(a.notificationInfo.timestamp).getTime();
    const dateB = new Date(b.notificationInfo.timestamp).getTime();
    return dateB - dateA;
  });

  return (
    <div css={groupStyles}>
      {sortedNotifications.map((item) => (
        <NotificationsCard notification={item} />
      ))}
    </div>
  );
};
