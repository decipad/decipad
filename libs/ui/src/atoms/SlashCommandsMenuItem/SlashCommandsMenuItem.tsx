import { css } from '@emotion/react';
import { useWindowListener } from '@decipad/react-utils';
import { FC, ReactNode, useCallback } from 'react';
import { noop } from '@decipad/utils';
import {
  black,
  cssVar,
  grey400,
  grey50,
  grey500,
  p12Regular,
  p14Medium,
} from '../../primitives';

const styles = css({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',
  columnGap: '12px',

  clipPath: 'inset(-8px -8px -8px -8px round 8px)',
  ':hover, &[data-focused="true"]': {
    backgroundColor: cssVar('highlightColor'),
    boxShadow: `0px 0px 0px 8px ${cssVar('highlightColor')}`,
  },
});

const iconStyles = css({
  width: '40px',
  height: '40px',

  display: 'grid',

  backgroundColor: cssVar('iconBackgroundColor'),
  borderRadius: '6px',
});
const textStyles = css({
  display: 'grid',
  textAlign: 'start',
  rowGap: '6px',
});

const soonStyles = css({
  padding: '2px 4px',
  borderRadius: '3px',
  backgroundColor: grey50.rgb,
  color: grey400.rgb,
  setCssVar('currentTextColor', cssVar('weakTextColor'))
  fontSize: '8px',
  marginLeft: '8px',
  height: '14px',
});

const inlineStyles = css({
  display: 'flex',
});

interface SlashCommandsMenuItemProps {
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
  readonly enabled: boolean;
  /**
   * Unfortunately, we canont use real browser focus for this menu since we need the editor to stay focused.
   * Even a "switching focus back and forth on key presses" does not work well enough because Slate tends to lose selection state on blur.
   */
  readonly focused?: boolean;
  readonly onExecute?: () => void;
}
export const SlashCommandsMenuItem = ({
  icon,
  title,
  description,
  enabled,
  focused,
  onExecute = noop,
}: SlashCommandsMenuItemProps): ReturnType<FC> => {
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (focused && event.key === 'Enter' && !event.shiftKey) {
        enabled ? onExecute() : noop();
        event.stopPropagation();
        event.preventDefault();
      }
    },
    [onExecute, focused, enabled]
  );
  useWindowListener('keydown', onKeyDown, true);

  return (
    <button
      role="menuitem"
      css={styles}
      onMouseDown={(event) => {
        enabled && onExecute();
        event.stopPropagation();
        event.preventDefault();
      }}
      data-focused={focused}
    >
      <span css={[iconStyles, enabled ? null : css({ opacity: '0.5' })]}>
        {icon}
      </span>
      <div css={textStyles}>
        <div css={inlineStyles}>
          <strong
            css={[
              css(p14Medium),
              css({ color: enabled ? black.rgb : grey400.rgb }),
            ]}
          >
            {title}
          </strong>
          <span css={enabled ? css({ display: 'none' }) : soonStyles}>
            SOON
          </span>
        </div>
        <span
          css={[
            css(p12Regular),
            css({ color: enabled ? grey500.rgb : grey400.rgb }),
          ]}
        >
          {description}
        </span>
      </div>
    </button>
  );
};
