import { ClientEventsContext } from '@decipad/client-events';
import { useWindowListener } from '@decipad/react-utils';
import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, MouseEvent, useCallback, useContext, useState } from 'react';
import { Button, Dot } from '../../atoms';
import { Bell, Close } from '../../icons';
import {
  grey500,
  cssVar,
  p13Regular,
  p14Medium,
  setCssVar,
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

/**
 * The styles for the content rendered without the need for the toggle to be activated. This is also the parent of the toggle component.
 */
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

/**
 * The styles for the description of the pop up.
 */
const descriptionStyles = css(p13Regular, {
  ...setCssVar('currentTextColor', cssVar('weakerTextColor')),
});

/**
 * The styles for the parent div that wraps the copy button and the text box.
 */
const clipboardWrapperStyles = css({
  border: '1px solid',
  borderColor: cssVar('highlightColor'),
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  whiteSpace: 'nowrap',
});

/**
 * The copy button styles.
 */
const copyButtonStyles = css(p13Regular, {
  display: 'flex',
  alignItems: 'center',
  backgroundColor: cssVar('highlightColor'),
  padding: '6px 12px',
  borderRadius: '6px',
});

/**
 * The link icon rendered inside the copy button styles.
 */
const copyButtonIconStyles = css({
  width: '18px',
  height: '18px',
  marginRight: '3px',
  '> svg > path': { stroke: cssVar('currentTextColor') },
});

/**
 * The link text box on the right side of the copy button styles.
 */
const padLinkTextStyles = css(
  p13Regular,
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    userSelect: 'all',

    width: '100%',
    overflow: 'hidden',
  }
);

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

const SNAPSHOT_NAME = 'Published 1';

/**
 * A component that handles the rendering of the notebook sharing pop up and the toggle logic.
 * @param link The notebook link to be rendered in the text box and copied to the clipboard on button click.
 * @returns The notebook sharing pop up.
 */
export const NotificationCenterPopUp = ({
  notebook,
  hasUnpublishedChanges = false,
  isPublished = false,
  isPublishing = false,
  onPublish = noop,
  onUnpublish = noop,
}: NotificationCenterPopUpProps): ReturnType<FC> => {
  const [copiedPublicStatusVisible, setCopiedPublicStatusVisible] =
    useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const clientEvent = useContext(ClientEventsContext);

  const handleClickOutside = () => {
    setShareMenuOpen(false);
  };
  useWindowListener('click', handleClickOutside);

  const buttonProps = {
    onClick: () => setShareMenuOpen(!shareMenuOpen),
  };

  const onPublishToggle = useCallback(
    (newIsPublished: boolean) => {
      newIsPublished ? onPublish() : onUnpublish();
    },
    [onPublish, onUnpublish]
  );

  return (
    <div
      css={wrapperStyles}
      onClick={useCallback((ev: MouseEvent) => ev.stopPropagation(), [])}
    >
      {isPublished ? (
        hasUnpublishedChanges ? (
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
        ) : (
          <Button
            type="secondary"
            size="naked"
            {...buttonProps}
            testId="publish-button"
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
        )
      ) : (
        <Button
          type="secondary"
          size="naked"
          {...buttonProps}
          testId="publish-button"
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
      )}

      <div>
        {shareMenuOpen && (
          <div css={[popUpStyles]}>
            <div css={innerPopUpStyles}>
              <div css={groupStyles}>
                <div css={titleAndToggleStyles}>
                  <p css={css(p14Medium)}>Notifications</p>
                  <button css={buttonWrapperStyles}>
                    <Close />
                  </button>
                </div>
              </div>
              <p> hehehe</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
