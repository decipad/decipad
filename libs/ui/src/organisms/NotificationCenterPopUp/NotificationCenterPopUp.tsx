import { ClientEventsContext } from '@decipad/client-events';
import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { FC, MouseEvent, useCallback, useContext, useState } from 'react';
import { Button, Dot } from '../../atoms';
import { Bell, Close } from '../../icons';
import {
  Notification,
  NotificationsWrapper,
} from '../../molecules/NotificationsWrapper/NotificationsWrapper';
import {
  grey500,
  cssVar,
  p14Medium,
  smallScreenQuery,
  transparency,
} from '../../primitives';

// eslint-disable-next-line camelcase
import notification_01 from './assets/img/notification_01.png';
// eslint-disable-next-line camelcase
import notification_02 from './assets/img/notification_02.png';

const buttonWrapperStyles = css({
  padding: '2px',
  flexShrink: 0,
  width: '28px',
  height: '28px',
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'center',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '8px',
  },
  svg: {
    height: '16px',
    width: '16px',
    stroke: 'pink',
  },
});

const wrapperStyles = css({
  position: 'relative',
  zIndex: 3,
});

/**
 * The parent div styles, this handles the position of the pop up relative to the button.
 */
const shadow1 = transparency(grey500, 0.02).rgba;
const shadow2 = transparency(grey500, 0.08).rgba;

const popUpStyles = css({
  position: 'absolute',
  top: 40,

  width: '308px',
  padding: '8px',
  [smallScreenQuery]: {
    width: '250px',
  },

  background: cssVar('backgroundColor'),
  border: '1px solid',
  borderColor: cssVar('strongHighlightColor'),
  borderRadius: '8px',
  boxShadow: `0px 1px 2px ${shadow1}, 0px 2px 12px ${shadow2}`,
});

const innerPopUpStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: '8px',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const horizontalGroupStyles = css(groupStyles, { flexDirection: 'row' });

const titleAndToggleStyles = css(horizontalGroupStyles, {
  justifyContent: 'space-between',
  padding: '0px 8px',
  alignItems: 'center',
});

interface NotificationCenterPopUpProps {
  notebook?: {
    id: string;
    name: string;
    snapshots?: {
      createdAt?: string;
      updatedAt?: string;
      snapshotName?: string;
    }[];
  };
  hasUnpublishedChanges?: boolean;
  isPublished?: boolean;
  isPublishing?: boolean;
  onPublish?: () => void;
  onRestore?: () => void;
  onUnpublish?: () => void;
}

export const NotificationCenterPopUp =
  ({}: NotificationCenterPopUpProps): ReturnType<FC> => {
    const [shareMenuOpen, setShareMenuOpen] = useState(false);
    const clientEvent = useContext(ClientEventsContext);

    const handleClickOutside = () => {
      setShareMenuOpen(false);
    };
    useWindowListener('click', handleClickOutside);

    const buttonProps = {
      onClick: () => setShareMenuOpen(!shareMenuOpen),
    };

    const notifications: Notification[] | null | undefined = [
      {
        notificationInfo: {
          id: '1',
          title: 'Blake Doe',
          author: 'Blake Doe',
          timestamp: new Date(2023, 2, 30),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '0',
          title:
            'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf sdasd asds sda dasd sdasdasds fsdf df dfsd df',
          timestamp: new Date(2017, 4, 4),
          email: 'test@decipad.com',
          // eslint-disable-next-line camelcase
          image: notification_01,
          body: 'aaa',
          url: 'https://app.decipad.com/docs/releases',
          format: 'post',
          type: 'global',
        },
        seen: true,
      },
      {
        notificationInfo: {
          id: '0',
          title: 'New in Decipad!',
          timestamp: new Date(2007, 4, 4),
          email: 'test@decipad.com',
          // eslint-disable-next-line camelcase
          image: notification_01,
          body: 'aaa',
          format: 'post',
          url: 'https://app.decipad.com/docs/releases',
          type: 'global',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '0',
          title: 'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf',
          timestamp: new Date(2014, 4, 4),
          email: 'test@decipad.com',
          // eslint-disable-next-line camelcase
          image: notification_02,
          body: 'aaa',
          format: 'post',
          url: 'https://app.decipad.com/docs/releases',
          type: 'global',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '0',
          title: 'New in Decipad! dfsdf dsfsdf dfsdfdf dfsdf',
          timestamp: new Date(2014, 4, 4),
          email: 'test@decipad.com',
          // eslint-disable-next-line camelcase
          image: notification_02,
          body: 'aaa',
          format: 'post',
          url: 'https://app.decipad.com/docs/releases',
          type: 'global',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '1',
          title: 'Blake Doe',
          author: 'Blake Doe',
          timestamp: new Date(2016, 5, 23),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Chris Doe',
          author: 'Chris Doe',
          timestamp: new Date(2015, 11, 27),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: true,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Peyton Swift',
          author: 'Peyton Swift',
          timestamp: new Date(2014, 9, 12),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Simão Dias mentioned you on a Notebook',
          author: 'Simão Dias',
          timestamp: new Date(2013, 12, 4),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Kelly',
          author: 'Kelly',
          timestamp: new Date(2012, 1, 4),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Sasha',
          author: 'Sasha',
          timestamp: new Date(2006, 6, 14),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Giulia',
          author: 'Giulia',
          timestamp: new Date(2010, 10, 15),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Giulia',
          author: 'Giulia',
          timestamp: new Date(2009, 2, 14),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
      {
        notificationInfo: {
          id: '2',
          title: 'Anna',
          author: 'Anna',
          timestamp: new Date(2008, 3, 24),
          email: 'test@decipad.com',
          format: 'short',
          type: 'personal',
        },
        seen: false,
      },
    ];

    return (
      <div
        css={wrapperStyles}
        onClick={useCallback(
          (ev: MouseEvent) => {
            ev.stopPropagation();
            clientEvent({
              type: 'action',
              action: 'open notification center',
            });
          },
          [clientEvent]
        )}
      >
        <Dot top={7} right={7} size={9} border="notification">
          <Button
            type="secondary"
            size="naked"
            {...buttonProps}
            testId="notification-button"
          >
            <span
              css={{
                display: 'block',
                padding: '4px',
                svg: {
                  height: '24px',
                  width: '24px',
                },
              }}
            >
              <Bell />
            </span>
          </Button>
        </Dot>

        <div>
          {shareMenuOpen && (
            <div css={[popUpStyles]}>
              <div css={innerPopUpStyles}>
                <div css={groupStyles}>
                  <div css={titleAndToggleStyles}>
                    <p
                      css={css(p14Medium, {
                        color: cssVar('strongTextColor'),
                      })}
                    >
                      Notifications
                    </p>
                    <button
                      css={buttonWrapperStyles}
                      onClick={() => setShareMenuOpen(false)}
                    >
                      <Close stroke={cssVar('weakerTextColor')} />
                    </button>
                  </div>
                </div>
                <NotificationsWrapper notifications={notifications} />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };
