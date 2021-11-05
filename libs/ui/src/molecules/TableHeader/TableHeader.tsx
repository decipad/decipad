import { css } from '@emotion/react';
import { ComponentProps, FC, useState } from 'react';
import { Number, Text, Placeholder } from '../../icons';
import { cssVar } from '../../primitives';
import { TableColumnMenu } from '../../organisms';

const columnStyles = css({
  backgroundColor: cssVar('highlightColor'),
  paddingLeft: '12px',
  verticalAlign: 'middle',

  // Keep hover effect when hovered, focused or the dropdown menu is opened.
  '&:hover, &:focus-within, &[data-menustate="open"]': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  '& > div > [type="button"]': {
    opacity: 0,
  },

  // Display the dropdown menu icon when hovering the cell, focusing the cell or
  // when the menu itself is opened.
  '&:hover > div > [type="button"], &:focus-within > div > [type="button"], &[data-menustate="open"] > div > [type="button"]':
    {
      opacity: 1,
    },
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  minHeight: '100%',
});

const columnTypeStyles = css({
  '& > svg': {
    height: '16px',
    width: '16px',
  },
});

const menuStyles = css({
  padding: '4px',
});

export const typeIcons = {
  string: Text,
  number: Number,
  'date/time': Placeholder,
  'date/day': Placeholder,
  'date/month': Placeholder,
  'date/year': Placeholder,
};

type Type = keyof typeof typeIcons;

export interface TableHeaderProps
  extends ComponentProps<typeof TableColumnMenu> {
  type: Type;
}

export const TableHeader = ({
  children,
  type,
  onChangeColumnType,
  onRemoveColumn,
}: TableHeaderProps): ReturnType<FC> => {
  const [isMenuOpen, setMenuOpen] = useState(false);

  const Icon = typeIcons[type];

  return (
    <th css={columnStyles} data-menustate={isMenuOpen ? 'open' : 'closed'}>
      <div css={headerWrapperStyles}>
        <span css={columnTypeStyles}>
          <Icon />
        </span>
        {children}
        <TableColumnMenu
          css={menuStyles}
          onChangeColumnType={onChangeColumnType}
          onRemoveColumn={onRemoveColumn}
          onOpenChange={setMenuOpen}
        />
      </div>
    </th>
  );
};
