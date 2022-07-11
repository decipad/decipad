import { css } from '@emotion/react';
import { useCallback, useState } from 'react';
import { Caret } from '../../icons';
import { MenuList } from '../../molecules';
import { MenuItem } from '../MenuItem/MenuItem';

const itemStyles = css({
  textAlign: 'right',
  whiteSpace: 'nowrap',
});

const triggerStyles = css({
  width: '1rem',
});
interface SelectProps<T extends string> {
  variant?: 'transparent';
  options: T[];
  value?: T;
  onChange: (newSelected: T) => void;
}

export function Select<T extends string>({
  options,
  value,
  onChange,
}: SelectProps<T>) {
  const [opened, setOpened] = useState(false);
  const onTriggerClick = useCallback(() => {
    setOpened(!opened);
  }, [opened]);
  return (
    <>
      <MenuList root open={opened} onChangeOpen={setOpened}>
        {options.map((text, index) => (
          <MenuItem
            itemAlignment="left"
            selected={value === text}
            key={index}
            onSelect={() => onChange(text)}
          >
            <span css={itemStyles}>{text}</span>
          </MenuItem>
        ))}
      </MenuList>
      <span css={triggerStyles} onClick={onTriggerClick}>
        <Caret variant="down" />
      </span>
    </>
  );
}
