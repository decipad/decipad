import { css } from '@emotion/react';
import { FC, PropsWithChildren, useState } from 'react';
import { useCombobox } from 'downshift';

const categoryWrapperStyles = css({
  border: '1px solid red',
});

interface CategoryCellProps {
  items: string[];
}

export const CategoryCell: FC<PropsWithChildren<CategoryCellProps>> = ({
  children,
  items: initialItems,
}) => {
  const [items, setItems] = useState(initialItems);
  const {
    isOpen,
    getToggleButtonProps,
    getMenuProps,
    getInputProps,
    getComboboxProps,
    highlightedIndex,
    getItemProps,
    selectedItem,
  } = useCombobox({
    onInputValueChange: ({ inputValue }) => {
      setItems(
        inputValue
          ? initialItems.filter((item) => item.includes(inputValue))
          : initialItems
      );
    },
    items,
  });
  return (
    <div css={categoryWrapperStyles}>
      <span {...getInputProps()}>{children}</span>
      <button ariaLabel="toggle menu" type="button" {...getToggleButtonProps()}>
        {isOpen ? <>&#8593;</> : <>&#8595;</>}
      </button>
    </div>
  );
};
