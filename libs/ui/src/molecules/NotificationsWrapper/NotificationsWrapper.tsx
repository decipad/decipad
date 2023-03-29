import { css } from '@emotion/react';
import { FC } from 'react';
import { Avatar } from '../../atoms';
import { cssVar, ellipsis, p12Regular, p13Medium } from '../../primitives';
import { PermissionType } from '../../types';

const NotificationsCard: FC<NotificationCardProps> = ({ notification }) => {
  if (notification === undefined) {
    return null;
  }
  return (
    <div css={collaboratorStyles} key={notification.notificationInfo.id}>
      <div css={userDetailsStyles}>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <div css={avatarStyles}>
            <Avatar
              name={notification.notificationInfo.title}
              email={notification.notificationInfo.email || ''}
            />
          </div>
          <span>
            <div
              css={css(p13Medium, ellipsis, {
                color: cssVar('strongTextColor'),
              })}
              title={notification.notificationInfo.title}
              style={{ maxWidth: '240px' }}
            >
              {notification.notificationInfo.title}
            </div>
            <div
              css={css(p12Regular, ellipsis, {
                color: cssVar('weakTextColor'),
              })}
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
          </span>
        </span>
        {notification.notificationInfo.image && (
          <div
            style={{
              padding: '8px 3px',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '150px',
                backgroundColor: 'lightgrey',
                borderRadius: '8px',
              }}
            ></div>
          </div>
        )}
        {notification.notificationInfo.body && (
          <div
            style={{
              padding: '2px 6px',
            }}
          >
            <div
              css={[
                css(p12Regular),
                {
                  p: {
                    marginBottom: '6px',
                  },
                },
              ]}
              style={{
                width: '100%',
              }}
            >
              <p>A new release just dropped!</p>
              <p>
                We've made several improvements, including easier-to-use charts
                and support for more flexible currency notation, like $2M or $2
                million.The improvements to currency may affect a small number
                of existing notebooks.
              </p>
              <p>
                We're temporarily not supporting shorthand notation for distance
                like m, mm and cm, but you can still use long form like meters.
              </p>
              <p>
                If your notebook has been affected, don't worry! Just reach out
                to our support team.
              </p>
              <p>You can read the full release notes here.</p>
            </div>
          </div>
        )}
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
  borderRadius: '8px',
  padding: '5px 5px',
  cursor: 'pointer',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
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
  gap: '2px',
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
