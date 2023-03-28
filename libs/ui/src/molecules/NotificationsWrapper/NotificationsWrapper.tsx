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
      <div css={userDetailsStyles}>
        <div css={css(p14Medium, ellipsis)} title={notification.profile.name}>
          {notification.profile.name}
        </div>
        <div
          css={css(p12Medium, ellipsis)}
          title={notification.profile.email ?? undefined}
        >
          {notification.profile.date?.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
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
    backgroundColor: 'pink',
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
  profile: {
    id: string;
    name: string;
    email?: string | null;
    image?: string | null;
    username?: string | null;
    date: Date;
  };
}

export const NotificationsWrapper: FC<NotificationsProps> = ({
  notifications,
}) => {
  if (!notifications?.length) {
    return null;
  }
  const sortedNotifications = notifications.sort((a, b) => {
    const dateA = new Date(a.profile.date).getTime();
    const dateB = new Date(b.profile.date).getTime();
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
