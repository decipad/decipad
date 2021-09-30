import { buildType, SerializedType, serializeType } from '@decipad/language';
import { css } from '@emotion/react';
import { useCallback, useState } from 'react';
import * as Icons from '../../icons';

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

type MenuItem = 'change-type' | 'change-type/number' | 'change-type/text';

interface ButtonProps {
  menuItem: MenuItem;
  icon: React.FC<React.HTMLProps<HTMLElement>>;
  text: string;
  onClick: (item: MenuItem) => void;
  isOpen?: boolean;
  children?: JSX.Element;
  'data-testid'?: string;
}

export const MenuButton: React.FC<ButtonProps> = ({
  menuItem,
  icon: Icon,
  text,
  onClick,
  isOpen,
  children,
  'data-testid': testId,
}) => {
  return (
    <li css={itemStyles}>
      <button
        data-testid={testId}
        css={buttonStyles}
        onClick={() => onClick(menuItem)}
      >
        <span role="presentation" css={iconStyles}>
          <Icon />
        </span>
        {text}
        {children && (
          <span role="presentation" css={arrowStyles}>
            <Icons.TinyArrow />
          </span>
        )}
      </button>
      {isOpen && children}
    </li>
  );
};

interface TableColumnMenuProps {
  onChangeColumnType?: (type: SerializedType) => void;
  initiallyOpen?: MenuItem | null;
}

export const TableColumnActions: React.FC<TableColumnMenuProps> = ({
  onChangeColumnType = noop,
  initiallyOpen: defaultOpen = null,
}) => {
  const [currentlyOpen, setCurrentlyOpen] =
    useState<MenuItem | null>(defaultOpen);

  const handleSubmenuClick = useCallback((item: MenuItem) => {
    setCurrentlyOpen((isOpen) => (isOpen ? null : item));
  }, []);

  const handleMenuClick = useCallback(
    (item: MenuItem) => {
      const newType =
        item === 'change-type/number' ? buildType.number() : buildType.string();
      onChangeColumnType(serializeType(newType));
    },
    [onChangeColumnType]
  );

  return (
    <DroopyMenu>
      <MenuButton
        icon={Icons.DataType}
        text="Change type"
        onClick={handleSubmenuClick}
        menuItem="change-type"
        isOpen={currentlyOpen === 'change-type'}
        data-testid="change-type-button"
      >
        <FloatingMenu>
          <MenuButton
            icon={Icons.Number}
            text="Number"
            onClick={handleMenuClick}
            menuItem="change-type/number"
            data-testid="change-type-to-number"
          />
          <MenuButton
            icon={Icons.Text}
            text="Text"
            onClick={handleMenuClick}
            menuItem="change-type/text"
          />
        </FloatingMenu>
      </MenuButton>
    </DroopyMenu>
  );
};
