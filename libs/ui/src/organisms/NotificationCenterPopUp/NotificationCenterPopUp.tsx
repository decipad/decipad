import { ClientEventsContext } from '@decipad/client-events';
import { useWindowListener } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { FC, MouseEvent, useCallback, useContext, useState } from 'react';
import { Button } from '../../atoms';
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

const wrapperStyles = css({
  position: 'relative',
});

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
  },
});

const innerButtonWrapperStyles = css({
  display: 'block',
  padding: '4px',
  svg: {
    height: '24px',
    width: '24px',
  },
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

const titleAndToggleStyles = css(groupStyles, p14Medium, {
  flexDirection: 'row',
  justifyContent: 'space-between',
  padding: '0px 8px',
  alignItems: 'center',
  color: cssVar('strongTextColor'),
});

interface NotificationCenterPopUpProps {
  notifications?: Notification[] | null | undefined;
  temporaryOffsetWorkspace?: boolean;
}

export const NotificationCenterPopUp = ({
  notifications,
  temporaryOffsetWorkspace,
}: NotificationCenterPopUpProps): ReturnType<FC> => {
  const [notificationMenuOpen, setNotificationsMenuOpen] = useState(false);
  const clientEvent = useContext(ClientEventsContext);

  const handleClickOutside = () => {
    setNotificationsMenuOpen(false);
  };
  useWindowListener('click', handleClickOutside);

  const buttonProps = {
    onClick: () => setNotificationsMenuOpen(!notificationMenuOpen),
  };

  const NotificationButton = ({ notification }: { notification?: boolean }) => {
    return (
      <Button
        type="platformUI"
        size="naked"
        {...buttonProps}
        testId="notification-button"
      >
        <span css={innerButtonWrapperStyles}>
          <Bell notification={notification} />
        </span>
      </Button>
    );
  };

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
      {
        // we might not load all notifications from the start so might be a cool idea to have a global variable when there are notifications and just read that
        notifications?.filter((notification) => notification.seen === false)
          .length !== 0 && notifications ? (
          <NotificationButton notification />
        ) : (
          <NotificationButton />
        )
      }

      <div>
        {notificationMenuOpen && (
          <div
            css={[popUpStyles, temporaryOffsetWorkspace && { left: '-120px' }]}
          >
            <div css={innerPopUpStyles}>
              <div css={groupStyles}>
                <div css={titleAndToggleStyles}>
                  <p>Notifications</p>
                  <button
                    css={buttonWrapperStyles}
                    onClick={() => setNotificationsMenuOpen(false)}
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
