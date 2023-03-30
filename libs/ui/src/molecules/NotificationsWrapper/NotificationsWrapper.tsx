import { css } from '@emotion/react';
import { FC } from 'react';
import { formatDistance } from 'date-fns';
import { AvatarLogo } from '@decipad/ui';
import { Avatar } from '../../atoms';
import {
  cssVar,
  ellipsis,
  p13Regular,
  p13Medium,
  p14Medium,
} from '../../primitives';
import { PermissionType } from '../../types';

const NotificationsCardPost: FC<NotificationCardProps> = ({ notification }) => {
  if (notification === undefined) {
    return null;
  }
  return (
    <div
      css={css(collaboratorStyles, notification.seen && { opacity: '50%' })}
      key={notification.notificationInfo.id}
    >
      <div css={userDetailsStyles}>
        {notification.notificationInfo.image && (
          <div
            style={{
              padding: '2px',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '150px',
                backgroundColor: '#eee',
                borderRadius: '8px',
              }}
            ></div>
          </div>
        )}
        <NotificationsCardShort notification={notification} />
        {notification.notificationInfo.body && (
          <>
            <div
              style={{
                padding: '0px 2px',
              }}
            >
              <div
                css={[
                  css(p13Regular),
                  {
                    color: cssVar('weakTextColor'),
                    width: '100%',
                    display: '-webkit-box',
                    overflow: 'hidden',
                    '-webkit-line-clamp': '6',
                    '-webkit-box-orient': 'vertical',
                    p: {
                      marginBottom: '6px',
                    },
                  },
                ]}
              >
                <p>A new release just dropped!</p>
                <p>
                  We've made several improvements, including easier-to-use
                  charts and support for more flexible currency notation, like
                  $2M or $2 million.The improvements to currency may affect a
                  small number of existing notebooks.
                </p>
                <p>
                  We're temporarily not supporting shorthand notation for
                  distance like m, mm and cm, but you can still use long form
                  like meters.
                </p>
                <p>
                  If your notebook has been affected, don't worry! Just reach
                  out to our support team.
                </p>
                <p>You can read the full release notes here.</p>
              </div>
            </div>
            <p
              css={css(p14Medium, ellipsis, {
                color: cssVar('strongTextColor'),
              })}
            >
              Learn More
            </p>
          </>
        )}
      </div>
    </div>
  );
};

const NotificationsCardShort: FC<NotificationCardShortProps> = ({
  notification,
  timeFormat: string,
}) => {
  if (notification === undefined) {
    return null;
  }
  return (
    <div
      css={css(collaboratorStyles, notification.seen && { opacity: '50%' })}
      key={notification.notificationInfo.id}
    >
      <div css={userDetailsStyles}>
        <span
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
          }}
        >
          <div css={avatarStyles}>
            {notification.notificationInfo.format === 'post' ? (
              <AvatarLogo />
            ) : (
              <Avatar
                name={notification.notificationInfo.title}
                email={notification.notificationInfo.email || ''}
              />
            )}
          </div>
          <span>
            <div
              css={css(p13Medium, {
                color: cssVar('strongTextColor'),
                display: '-webkit-box',
                overflow: 'hidden',
                '-webkit-line-clamp': '2',
                '-webkit-box-orient': 'vertical',
              })}
              style={{ maxWidth: '240px' }}
            >
              {notification.notificationInfo.title}
            </div>
            <div
              css={css(p13Regular, ellipsis, {
                color: cssVar('weakTextColor'),
              })}
            >
              {notification.notificationInfo.timestamp &&
                (string === 'realDate'
                  ? formatDistance(
                      new Date(notification.notificationInfo.timestamp),
                      new Date(),
                      {
                        addSuffix: true,
                      }
                    )
                  : new Date(
                      notification.notificationInfo.timestamp
                    ).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    }))}
            </div>
          </span>
        </span>
      </div>
    </div>
  );
};

const NotificationsCard: FC<NotificationCardProps> = ({ notification }) => {
  if (!notification) {
    return null;
  }

  switch (notification.notificationInfo.format) {
    case 'post':
      return <NotificationsCardPost notification={notification} />;
    case 'short':
      return (
        <NotificationsCardShort
          notification={notification}
          timeFormat="realDate"
        />
      );
    default:
      return null;
  }
};

type NotificationsProps = {
  notifications?: Notification[] | null;
  onRemoveCollaborator?: (userId: string) => void;
  onChangePermission?: (userId: string, permission: PermissionType) => void;
};

type NotificationCardProps = {
  notification?: Notification;
};

type NotificationCardShortProps = {
  notification?: Notification;
  timeFormat?: 'realDate';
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
  marginTop: '3px',
});

const userDetailsStyles = css({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '350px',
  overflowY: 'auto',
  gap: '2px',
});

function NotificationCardSeparator() {
  return (
    <span
      style={{
        padding: '8px',
        color: cssVar('borderColor'),
      }}
    >
      <hr />
    </span>
  );
}

export interface Notification {
  notificationInfo: {
    id: string;
    title: string;
    email?: string | null;
    image?: string | null;
    body?: string | null;
    author?: string | null;
    timestamp: Date;
    format?: 'post' | 'short' | null;
    type?: 'global' | 'personal' | null;
  };
  expiration?: Date;
  seen: boolean;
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

  let prevNotificationFormat: 'post' | 'short' | undefined | null;
  const loadedPosts = false;

  return (
    <div css={groupStyles}>
      {sortedNotifications.map((item, index) => {
        if (
          // if the current and previous notification are in the format short don't add separator
          prevNotificationFormat === item.notificationInfo.format &&
          prevNotificationFormat === 'short'
        ) {
          prevNotificationFormat = item.notificationInfo.format;
          return <NotificationsCard notification={item} />;
        }
        prevNotificationFormat = item.notificationInfo.format;
        if (index !== 0) {
          // always add a separator when the notifications are different formats or are from the format post, except for the first notification
          return (
            <>
              <NotificationCardSeparator />
              <NotificationsCard notification={item} />
            </>
          );
        }
        if (
          // when loading more notifications add a separator to the first notification if it has a post format (to continue the pattern as you scroll down)
          index === 0 &&
          loadedPosts &&
          item.notificationInfo.format === 'post'
        ) {
          return (
            <>
              <NotificationCardSeparator />
              <NotificationsCard notification={item} />
            </>
          );
        }

        // by default never add separators to notifications
        return <NotificationsCard notification={item} />;
      })}
    </div>
  );
};
