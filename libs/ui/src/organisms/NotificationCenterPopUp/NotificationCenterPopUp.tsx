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

const buttonWrapperStyles = css({
  padding: '2px',
  flexShrink: 0,
  width: '18px',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '50%',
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
  top: 45,

  width: '308px',
  padding: '16px',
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
  gap: '16px',
});

const groupStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const horizontalGroupStyles = css(groupStyles, { flexDirection: 'row' });

const titleAndToggleStyles = css(horizontalGroupStyles, {
  justifyContent: 'space-between',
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
        profile: {
          id: '0',
          name: 'John Doe',
          email: 'test@decipad.com',
        },
      },
      {
        profile: {
          id: '1',
          name: 'Blake Doe',
          email: 'test@decipad.com',
        },
      },
      {
        profile: {
          id: '2',
          name: 'Chris Doe',
          email: 'test@decipad.com',
        },
      },
    ];

    return (
      <div
        css={wrapperStyles}
        onClick={useCallback((ev: MouseEvent) => ev.stopPropagation(), [])}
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
                    <p css={css(p14Medium)}>Notifications</p>
                    <button
                      css={buttonWrapperStyles}
                      onClick={() => setShareMenuOpen(false)}
                    >
                      <Close />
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
