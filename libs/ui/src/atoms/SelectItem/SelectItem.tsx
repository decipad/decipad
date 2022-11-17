import { FC, ReactNode, useCallback, useRef, useState } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { useWindowListener } from '@decipad/react-utils';
import { cssVar, p14Medium } from '../../primitives';
import { Close, Edit } from '../../icons';
import { DropdownOption } from '../../molecules';

const wrapper = css({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  padding: '6px',
  justifyContent: 'space-between',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '6px',
  },
});

const textStyles = css(p14Medium, {
  textAlign: 'start',
});

const iconStyles = css({
  width: 24,
  height: 24,
  cursor: 'pointer',
});

export interface SelectItemProps {
  readonly item: string;
  readonly focused: boolean;
  readonly editable?: boolean;
  readonly onClick?: (e: string) => void;
  readonly removeOption?: (o: string) => void;
  readonly editOption?: (o: string, n: string) => void;
  readonly icon?: ReactNode;
}

/*
 * SelectItem is a component used in SelectMenu to display a "Select" menu of options
 * This is used through parts of the application that need a dropdown in order to be
 * consist in design everywhere
 */
export const SelectItem: FC<SelectItemProps> = ({
  item,
  icon,
  onClick = noop,
  removeOption = noop,
  editOption = noop,
  focused = false,
}) => {
  const itemRef = useRef<HTMLDivElement>(null);

  const [newValue, setNewValue] = useState(item);
  const [editing, setEditing] = useState(false);

  const keydown = useCallback(
    (event: KeyboardEvent) => {
      switch (true) {
        case event.key === 'Enter' && editing:
          setEditing(false);
          editOption(item, newValue);
          break;
      }
    },
    [editOption, editing, item, newValue]
  );
  useWindowListener('keydown', keydown, true);

  if (focused) {
    itemRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  }

  if (editing) {
    return (
      <DropdownOption show={true} value={newValue} setValue={setNewValue} />
    );
  }

  return (
    <div
      ref={itemRef}
      css={[
        wrapper,
        focused && {
          backgroundColor: cssVar('highlightColor'),
          borderRadius: '6px',
        },
      ]}
      onClick={() => onClick(item)}
    >
      <div css={{ display: 'flex', gap: '4px' }}>
        {icon && <div css={{ width: 16, height: 16 }}>{icon}</div>}
        <div css={textStyles}>{item}</div>
      </div>
      <div css={{ display: 'flex' }}>
        <div
          css={iconStyles}
          onClick={(e) => {
            e.stopPropagation();
            setEditing(true);
          }}
        >
          <Edit />
        </div>
        <div css={iconStyles} onClick={() => removeOption(item)}>
          <Close />
        </div>
      </div>
    </div>
  );
};
