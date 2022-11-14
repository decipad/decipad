import { css } from '@emotion/react';
import { useWindowListener } from '@decipad/react-utils';
import { FC, useCallback, useRef, useState } from 'react';
import { noop } from '@decipad/utils';
import {
  Calendar,
  Close,
  Edit,
  Formula,
  Number,
  Table,
  Text,
} from '../../icons';
import { setCssVar, cssVar, p14Medium, teal600 } from '../../primitives';
import { DropdownOption } from '../../molecules';

const wrapperStyles = (focused: boolean) =>
  css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px',
    ':hover': {
      backgroundColor: cssVar('highlightColor'),
      borderRadius: '6px',
    },
    ...(focused && {
      backgroundColor: cssVar('highlightColor'),
      borderRadius: '6px',
    }),
  });

const styles = css({
  width: '100%',
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  alignItems: 'center',
  columnGap: '4px',
});

const iconStyles = css(setCssVar('currentTextColor', teal600.rgb), {
  width: '16px',
  height: '16px',
  display: 'grid',
  borderRadius: '6px',
});
const textStyles = css({
  display: 'grid',
  textAlign: 'start',
});

interface AutoCompleteMenuItemProps {
  readonly kind: string;
  readonly identifier: string;
  readonly type: string;

  /**
   * Unfortunately, we cannot use real browser focus for this menu since we need the editor to stay focused.
   * Even a "switching focus back and forth on key presses" does not work well enough because Slate tends to lose selection state on blur.
   */
  readonly focused?: boolean;
  readonly onExecute?: () => void;
  readonly onRemove?: () => void;
  readonly onEdit?: (o: string, n: string) => void;
  readonly dropdown?: boolean;
}

export const AutoCompleteMenuItem = ({
  identifier,
  type,
  focused = false,
  onExecute = noop,
  onRemove = noop,
  dropdown = false,
  onEdit = noop,
}: AutoCompleteMenuItemProps): ReturnType<FC> => {
  const itemRef = useRef<HTMLButtonElement>(null);

  const [editing, setEditing] = useState(false);
  const [newValue, setNewValue] = useState(identifier);

  const onKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if ((event.key === 'Enter' || event.key === 'Tab') && !event.shiftKey) {
        if (!dropdown && focused) {
          onExecute();
          event.stopPropagation();
          event.preventDefault();
        } else if (dropdown && editing) {
          setEditing(false);
          onEdit(identifier, newValue);
        }
      }
    },
    [onExecute, focused, dropdown, editing, identifier, newValue, onEdit]
  );
  useWindowListener('keydown', onKeyDown, true);

  if (focused) {
    itemRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }

  if (dropdown && editing) {
    return (
      <DropdownOption show={editing} value={newValue} setValue={setNewValue} />
    );
  }

  return (
    <div css={wrapperStyles(focused)}>
      <button
        role="menuitem"
        css={styles}
        onMouseDown={(event) => {
          onExecute();
          event.stopPropagation();
          event.preventDefault();
        }}
        ref={itemRef}
      >
        {!dropdown && (
          <span css={iconStyles}>
            {{
              number: <Number />,
              string: <Text />,
              date: <Calendar />,
              table: <Table />,
              function: <Formula />,
            }[type] || <Number />}
          </span>
        )}
        <div css={textStyles}>
          <strong css={css(p14Medium)}>{identifier}</strong>
        </div>
      </button>
      {dropdown && (
        <>
          <div
            css={{ width: 24, height: 24, cursor: 'pointer' }}
            onClick={() => setEditing(true)}
          >
            <Edit />
          </div>
          <div
            css={{ width: 24, height: 24, cursor: 'pointer' }}
            onClick={onRemove}
          >
            <Close />
          </div>
        </>
      )}
    </div>
  );
};
