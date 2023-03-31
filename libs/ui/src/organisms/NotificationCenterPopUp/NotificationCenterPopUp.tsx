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
  brand600,
  smallScreenQuery,
  transparency,
} from '../../primitives';

// eslint-disable-next-line camelcase
// eslint-disable-next-line camelcase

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
  notifications: Notification[] | null | undefined;
  temporaryOffsetWorkspace?: boolean;
}

export const NotificationCenterPopUp = ({
  notifications,
  temporaryOffsetWorkspace,
}: NotificationCenterPopUpProps): ReturnType<FC> => {
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const clientEvent = useContext(ClientEventsContext);

  const handleClickOutside = () => {
    setShareMenuOpen(false);
  };
  useWindowListener('click', handleClickOutside);

  const buttonProps = {
    onClick: () => setShareMenuOpen(!shareMenuOpen),
  };

  const NotificationButton = () => {
    return (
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
          <Dot
            top={7}
            right={7}
            size={9}
            border="notification"
            color={brand600}
          >
            <NotificationButton />
          </Dot>
        ) : (
          <NotificationButton />
        )
      }

      <div>
        {shareMenuOpen && (
          <div
            css={[popUpStyles, temporaryOffsetWorkspace && { left: '-120px' }]}
          >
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
