import { css } from '@emotion/react';
import { useState } from 'react';
import { TinyArrow, DataType, Number, Text } from '../../icons';

import {
  p14Regular,
  setCssVar,
  cssVar,
  grey400,
  grey100,
} from '../../primitives';
import { noop } from '../../utils';
import { DroopyMenu, FloatingMenu } from './wrappers';

const itemStyles = css(p14Regular, {
  display: 'grid',
  position: 'relative',
  height: '32px',

  rowGap: '10px',
});

const interactibleContentStyles = {
  display: 'flex',
  alignItems: 'center',
  borderRadius: 6,
  padding: '0 6px',
};

const iconStyles = css({
  marginRight: 6,
  width: 16,
  height: 16,
});

const arrowStyles = css({
  width: 8,
  height: 8,
  marginLeft: 'auto',
  marginRight: 2,
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),
});

const buttonStyles = css(p14Regular, {
  ...interactibleContentStyles,
  color: grey400.rgb,
  ...setCssVar('currentTextColor', grey400.rgb),
  height: 30,
  ':hover, :focus': {
    backgroundColor: grey100.rgb,
  },
});

type MenuItem =
  | 'change-type'
  | 'change-type/number'
  | 'change-type/text'
  | 'change-type/date'
  | 'change-type/date/time'
  | 'change-type/date/day'
  | 'change-type/date/month'
  | 'change-type/date/year';

interface ButtonProps {
  menuItem: MenuItem;
  icon: React.FC<React.HTMLProps<HTMLElement>>;
  iconTitle?: string;
  text: string;
  onClick: (item: MenuItem) => void;
  isOpen?: boolean;
  children?: JSX.Element;
}

export const MenuButton: React.FC<ButtonProps> = ({
  menuItem,
  icon: Icon,
  iconTitle,
  text,
  onClick,
  isOpen,
  children,
}) => {
  return (
    <li css={itemStyles}>
      <button
        css={buttonStyles}
        onClick={(e) => {
          e.stopPropagation();
          onClick(menuItem);
        }}
      >
        <span role="presentation" css={iconStyles}>
          <Icon title={iconTitle} />
        </span>
        {text}
        {children && (
          <span role="presentation" css={arrowStyles}>
            <TinyArrow direction="right" />
          </span>
        )}
      </button>
      {isOpen && children}
    </li>
  );
};

type TableCellType =
  | 'string'
  | 'number'
  | 'date/time'
  | 'date/day'
  | 'date/month'
  | 'date/year';

interface TableColumnMenuProps {
  onChangeColumnType?: (type: TableCellType) => void;
}

export const TableColumnActions: React.FC<TableColumnMenuProps> = ({
  onChangeColumnType = noop,
}) => {
  const [currentlyOpen, setCurrentlyOpen] = useState<MenuItem | null>(null);

  return (
    <DroopyMenu>
      <MenuButton
        icon={DataType}
        text="Change type"
        onClick={(item) => {
          setCurrentlyOpen((open) => (open === item ? null : item));
        }}
        menuItem="change-type"
        isOpen={currentlyOpen?.startsWith('change-type')}
      >
        <FloatingMenu>
          <MenuButton
            icon={Number}
            text="Number"
            onClick={() => onChangeColumnType('number')}
            menuItem="change-type/number"
          />
          <MenuButton
            icon={Text}
            text="Text"
            onClick={() => onChangeColumnType('string')}
            menuItem="change-type/text"
          />
          <MenuButton
            icon={DataType}
            text="Date"
            iconTitle="Date"
            onClick={(item) => {
              setCurrentlyOpen((open) => (open === item ? null : item));
            }}
            menuItem="change-type/date"
            isOpen={currentlyOpen?.startsWith('change-type/date')}
          >
            <FloatingMenu>
              <MenuButton
                icon={DataType}
                iconTitle="Year"
                text="Year"
                onClick={() => onChangeColumnType('date/year')}
                menuItem="change-type/date/year"
              />
              <MenuButton
                icon={DataType}
                iconTitle="Month"
                text="Month"
                onClick={() => onChangeColumnType('date/month')}
                menuItem="change-type/date/month"
              />
              <MenuButton
                icon={DataType}
                iconTitle="Day"
                text="Day"
                onClick={() => onChangeColumnType('date/day')}
                menuItem="change-type/date/day"
              />
              <MenuButton
                icon={DataType}
                iconTitle="Time"
                text="Time"
                onClick={() => onChangeColumnType('date/time')}
                menuItem="change-type/date/time"
              />
            </FloatingMenu>
          </MenuButton>
        </FloatingMenu>
      </MenuButton>
    </DroopyMenu>
  );
};
