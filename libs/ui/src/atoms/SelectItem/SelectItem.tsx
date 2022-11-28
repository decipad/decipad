import { FC, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { useWindowListener } from '@decipad/react-utils';
import { Result } from '@decipad/computer';
import { cssVar, p14Medium } from '../../primitives';
import { Edit, Trash } from '../../icons';
import { DropdownOption } from '../../molecules';

const wrapper = css({
  width: '100%',
  overflow: 'hidden',
  height: '32px',
  paddingLeft: '6px',
  paddingRight: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  ':hover': {
    backgroundColor: cssVar('highlightColor'),
    borderRadius: '6px',
  },
});

const textStyles = css(p14Medium, {
  textAlign: 'start',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  flexGrow: 0,
});

const iconWrapper = css({
  display: 'none',
  alignItems: 'center',
  gap: '4px',
});

const iconStyles = css({
  cursor: 'pointer',
  width: 24,
  height: 24,
});

export type SelectItemTypes = 'column';
export interface SelectItems {
  item: string;
  type?: SelectItemTypes;
  focused?: boolean;
  itemValue?: Result.Result;
  icon?: ReactNode;
}

export type EditItemsOptions = {
  readonly onRemoveOption?: (a: string) => void;
  readonly onEditOption?: (a: string, b: string) => void;
  readonly onExecute: (a: string, t?: SelectItemTypes) => void;
};

type SelectItemProps = EditItemsOptions & {
  readonly item: SelectItems;
  readonly isEditAllowed?: boolean;
};

/*
 * SelectItem is a component used in SelectMenu to display a "Select" menu of options
 * This is used through parts of the application that need a dropdown in order to be
 * consist in design everywhere
 */
export const SelectItem: FC<SelectItemProps> = ({
  item,
  onExecute,
  isEditAllowed = false,
  onRemoveOption = noop,
  onEditOption = noop,
}) => {
  const itemRef = useRef<HTMLInputElement>(null);

  const [newValue, setNewValue] = useState(item.item);
  const [editing, setEditing] = useState(false);
  const [hovered, setHovered] = useState(false);

  const keydown = useCallback(
    (event: KeyboardEvent) => {
      if (
        (event.key === 'Enter' || event.key === 'Tab') &&
        !editing &&
        item.focused
      ) {
        onExecute(item.item);
      } else if ((event.key === 'Enter' || event.key === 'Escape') && editing) {
        setEditing(false);
        onEditOption(item.item, newValue);
      }
    },
    [onEditOption, editing, item, newValue, onExecute]
  );
  useWindowListener('keydown', keydown, true);

  useEffect(() => {
    if (editing) {
      itemRef.current?.focus();
    }
  }, [editing]);

  if (editing) {
    return (
      <DropdownOption
        ref={itemRef}
        show={true}
        value={newValue}
        setValue={setNewValue}
      />
    );
  }

  return (
    <div
      css={[
        wrapper,
        item.focused && {
          backgroundColor: cssVar('highlightColor'),
          borderRadius: '6px',
        },
      ]}
      onClick={() => {
        onExecute(item.item, item.type);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid="dropdownOption"
    >
      <div css={{ display: 'flex', gap: '4px', maxWidth: '100%' }}>
        {item.icon && <div css={{ width: 16, height: 16 }}>{item.icon}</div>}
        <span css={textStyles}>{item.item}</span>
      </div>
      {isEditAllowed && (
        <div css={[iconWrapper, hovered && { display: 'flex' }]}>
          <div
            css={iconStyles}
            onClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
          >
            <Edit />
          </div>
          <div
            css={[iconStyles, { width: 14, height: 14 }]}
            onClick={(e) => {
              // Prevents parent onClick from firing
              e.preventDefault();
              e.stopPropagation();
              onRemoveOption(item.item);
            }}
          >
            <Trash />
          </div>
        </div>
      )}
    </div>
  );
};
