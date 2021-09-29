import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';
import { Icons, TableColumnActions } from '@decipad/ui';
import { ComponentProps, useCallback, useState } from 'react';
import { noop } from '@decipad/utils';

const openerWidth = 40;

const columnStyles = css({
  position: 'relative',
  fontWeight: 'normal',
  padding: '12px',
  textAlign: 'left',
  backgroundColor: '#F5F7FA',
  fontSize: '14px',
  paddingRight: openerWidth,
  color: '#4D5664',
});

const dropdownStyles = css({
  position: 'absolute',
  left: 0,
  right: 0,
  top: '100%',
});

const openerStyles = css({
  position: 'absolute',
  right: 0,
  top: 0,
  height: '100%',
  width: 8.5,
  padding: '0 15.5px',
  boxSizing: 'content-box',
  userSelect: 'none',
});

const arrowWrapperStyles = css({
  transform: 'rotate(90deg)',
  display: 'inline-block',
});

export const ThElement = ({
  attributes,
  nodeProps,
  children,
  onChangeColumnType = noop,
}: ComponentProps<PlatePluginComponent> &
  ComponentProps<typeof TableColumnActions>): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleOpen = useCallback(() => {
    setIsOpen((open) => !open);
  }, []);

  return (
    <th css={columnStyles} {...attributes} {...nodeProps}>
      {children}

      <button css={openerStyles} contentEditable={false} onClick={toggleOpen}>
        <span css={arrowWrapperStyles}>
          <Icons.TinyArrow />
        </span>
      </button>

      {isOpen && (
        <div css={dropdownStyles} contentEditable={false}>
          <TableColumnActions
            onChangeColumnType={(newType) => {
              setIsOpen(false);
              onChangeColumnType(newType);
            }}
          />
        </div>
      )}
    </th>
  );
};
