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
    <div css={collaboratorStyles} key={notification.profile.id}>
      <div css={avatarStyles}>
        <Avatar
          name={notification.profile.name}
          email={notification.profile.email || ''}
        />
      </div>
      {notification.profile.email === notification.profile.name ? (
        <div css={userDetailsStyles}>
          <div
            css={css(p12Medium, ellipsis)}
            title={notification.profile.email ?? undefined}
          >
            {notification.profile.email}
          </div>
        </div>
      ) : (
        <div css={userDetailsStyles}>
          <div css={css(p14Medium, ellipsis)} title={notification.profile.name}>
            {notification.profile.name}
          </div>
          <div
            css={css(p12Medium, ellipsis)}
            title={notification.profile.email ?? undefined}
          >
            {notification.profile.email}
          </div>
        </div>
      )}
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
  gap: '8px',
});

export interface Notification {
  profile: {
    id: string;
    name: string;
    email?: string | null;
    image?: string | null;
    username?: string | null;
  };
}

export const NotificationsWrapper: FC<NotificationsProps> = ({
  notifications,
}) => {
  if (!notifications?.length) {
    return null;
  }
  const sortedNotifications = notifications.sort((a, b) => {
    return a.profile.name.localeCompare(b.profile.name);
  });

  return (
    <div css={groupStyles}>
      {sortedNotifications.map((item) => (
        <NotificationsCard notification={item} />
      ))}
    </div>
  );
};
