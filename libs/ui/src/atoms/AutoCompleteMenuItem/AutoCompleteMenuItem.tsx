import { css } from '@emotion/react';
import { useWindowListener } from '@decipad/react-utils';
import { FC, useCallback } from 'react';
import { noop } from '@decipad/utils';
import { Text } from '../../icons';
import { setCssVar, cssVar, p14Medium, teal600 } from '../../primitives';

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

const iconStyles = {
  width: '40px',
  height: '40px',

  display: 'grid',
  padding: '12px',

  borderRadius: '6px',
};
const textStyles = css({
  display: 'grid',
  textAlign: 'start',
  rowGap: '6px',
});

const variableIconStyles = css({
  ...iconStyles,
  ...setCssVar('currentTextColor', teal600.rgb),
});

interface AutoCompleteMenuItemProps {
  readonly kind: string;
  readonly identifier: string;

  /**
   * Unfortunately, we canont use real browser focus for this menu since we need the editor to stay focused.
   * Even a "switching focus back and forth on key presses" does not work well enough because Slate tends to lose selection state on blur.
   */
  readonly focused?: boolean;
  readonly onExecute?: () => void;
}
export const AutoCompleteMenuItem = ({
  identifier,
  focused,
  onExecute = noop,
}: AutoCompleteMenuItemProps): ReturnType<FC> => {
  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (focused && event.key === 'Enter' && !event.shiftKey) {
        onExecute();
        event.stopPropagation();
        event.preventDefault();
      }
    },
    [onExecute, focused]
  );
  useWindowListener('keydown', onKeyDown, true);

  return (
    <button
      role="menuitem"
      css={styles}
      onMouseDown={(event) => {
        onExecute();
        event.stopPropagation();
        event.preventDefault();
      }}
      data-focused={focused}
    >
      <span css={variableIconStyles}>
        <Text />
      </span>
      <div css={textStyles}>
        <strong css={css(p14Medium)}>{identifier}</strong>
      </div>
    </button>
  );
};
