import { css } from '@emotion/react';
import { ClientEventsContext } from '@decipad/client-events';
import { FC, useCallback, useState, useContext } from 'react';
import { formatDistance } from 'date-fns';
import { AvatarLogo, LoadingIndicator } from '@decipad/ui';
import { Avatar } from '../../atoms';
import {
  cssVar,
  ellipsis,
  p13Regular,
  p13Medium,
  p14Medium,
  offBlack,
  transparency,
  weakOpacity,
} from '../../primitives';
import { PermissionType } from '../../types';
import { ArrowDiagonalTopRight } from '../../icons';

const NotificationsCardPost: FC<NotificationCardProps> = ({
  notification,
  noDate = false,
}) => {
  const [hovoredPost, setHoveredPost] = useState(false);

  const clientEvent = useContext(ClientEventsContext);

  const onMouseEnter = useCallback(() => {
    setHoveredPost(true);
  }, [setHoveredPost]);

  const onMouseLeave = useCallback(() => {
    setHoveredPost(false);
  }, [setHoveredPost]);

  if (notification === undefined) {
    return null;
  }
  return (
    <div
      css={css(
        interactionNotificationStyles,
        notificationStyles,
        notification.seen && { opacity: '55%' }
      )}
      key={notification.notificationInfo.id}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={() =>
        clientEvent({
          type: 'action',
          action: 'notification clicked',
          props: {
            type: 'post',
            url: 'test',
          },
        })
      }
    >
      <a
        href={notification.notificationInfo.url || '/'}
        target="_blank"
        rel="noreferrer"
      >
        <div css={userDetailsStyles}>
          {notification.notificationInfo.image && (
            <div
              css={css({
                padding: '2px 2px 4px 2px',
              })}
            >
              <img
                css={css({
                  width: '100%',
                  maxHeight: '150px',
                  backgroundColor: '#eee',
                  borderRadius: '8px',
                })}
                alt={notification.notificationInfo.title}
                src={notification.notificationInfo.image}
              ></img>
            </div>
          )}
          <NotificationsCardShort notification={notification} noDate={noDate} />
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
                    },
                  ]}
                >
                  {notification.notificationInfo.body}
                </div>
              </div>
              <button
                css={css(p14Medium, ellipsis, {
                  color: cssVar('strongTextColor'),
                  width: 'fit-content',
                  padding: '5px 5px 0px 2px',
                  height: '35px',
                })}
              >
                {notification.notificationInfo.expandText
                  ? notification.notificationInfo.expandText
                  : 'Learn more'}
                <span
                  css={{
                    display: 'flex',
                    alignItems: 'center',
                    float: 'right',
                    backgroundColor: transparency(offBlack, weakOpacity).rgba,
                    borderRadius: '4px',
                    height: '20px',
                    width: '20px',
                    padding: '5px',
                    marginLeft: '5px',
                    opacity: hovoredPost ? '1' : '0',
                    svg: {
                      width: '16px',
                      height: '16px',
                    },
                  }}
                >
                  <ArrowDiagonalTopRight />
                </span>
              </button>
            </>
          )}
        </div>
      </a>
    </div>
  );
};

const NotificationsCardGeneral: FC<NotificationCardProps> = ({
  notification,
  noDate,
}) => <NotificationsCardPost notification={notification} noDate={noDate} />;

const NotificationsCardShort: FC<NotificationCardShortProps> = ({
  notification,
  timeFormat: string,
  noDate = false,
}) => {
  if (notification === undefined) {
    return null;
  }
  return (
    <div
      css={css(
        interactionNotificationStyles,
        notificationStyles,
        notification.seen && { opacity: '50%' }
      )}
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
            {notification.notificationInfo.format !== 'short' ? (
              <AvatarLogo />
            ) : (
              <Avatar
                name={notification.notificationInfo.title}
                email={notification.notificationInfo.email || ''}
              />
            )}
          </div>
          <span
            style={{
              height: '-webkit-fill-available',
              alignSelf: 'center',
              minHeight: 'fit-content',
            }}
          >
            <div
              css={css(p13Medium, {
                color: cssVar('strongTextColor'),
                display: '-webkit-box',
                overflow: 'hidden',
                '-webkit-line-clamp': '2',
                '-webkit-box-orient': 'vertical',
                height: '-webkit-fill-available',
              })}
              style={{
                maxWidth: '240px',
                height: '-webkit-fill-available',
                minHeight: 'fit-content',
              }}
            >
              {notification.notificationInfo.title}
            </div>
            <div
              css={css(p13Regular, ellipsis, {
                color: cssVar('weakTextColor'),
              })}
            >
              {notification.notificationInfo.timestamp &&
                !noDate &&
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

const NotificationsEmpty: FC<NotificationCardShortProps> = () => {
  return (
    <div css={css(notificationStyles)}>
      <div css={userDetailsStyles}>
        <span
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
          }}
        >
          <div
            css={[
              css(p13Regular),
              {
                color: cssVar('weakTextColor'),
                width: '100%',
              },
            ]}
          >
            <p>You have no notifications right now.</p>
          </div>
        </span>
      </div>
    </div>
  );
};

const NotificationsLoading: FC<NotificationCardShortProps> = () => {
  return (
    <div
      style={{
        margin: 'auto',
        width: '28px',
        height: '32px',
      }}
    >
      <LoadingIndicator />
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
    case 'generic':
      return (
        <NotificationsCardGeneral notification={notification} noDate={true} />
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
  noDate?: boolean;
};

type NotificationCardShortProps = {
  notification?: Notification;
  timeFormat?: 'realDate';
  noDate?: boolean;
};

const interactionNotificationStyles = css({
  cursor: 'pointer',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
  },
});

const notificationStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  borderRadius: '8px',
  padding: '5px 5px',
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
  maxHeight: '400px',
  overflowY: 'auto',
  gap: '2px',
});

function NotificationCardSeparator() {
  return (
    <span
      style={{
        padding: '8px 6px',
        color: cssVar('borderColor'),
      }}
    >
      <hr style={{ color: cssVar('borderColor') }} />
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
    format?: 'post' | 'short' | 'generic' | null;
    type?: 'global' | 'personal' | null;
    url?: string;
    expandText?: string | null;
  };
  expiration?: Date;
  seen: boolean;
}

export const NotificationsWrapper: FC<NotificationsProps> = ({
  notifications,
}) => {
  if (!notifications?.length) {
    return <NotificationsEmpty />;
  }
  const sortedNotifications = notifications.sort((a, b) => {
    const dateA = new Date(a.notificationInfo.timestamp).getTime();
    const dateB = new Date(b.notificationInfo.timestamp).getTime();
    return dateB - dateA;
  });

  let prevNotificationFormat: 'post' | 'short' | 'generic' | undefined | null;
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
          item.notificationInfo.format !== 'short'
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
