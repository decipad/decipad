import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { once } from 'ramda';
import { FC, useCallback } from 'react';
import { MenuItem, Tooltip } from '../../atoms';
import { Delete, Hide, Show, DragHandle } from '../../icons';
import { MenuList } from '../../molecules';
import { p12Bold, p12Regular } from '../../primitives';
import { editorLayout } from '../../styles';

const gridStyles = once(() =>
  css({
    display: 'grid',
    gridTemplate: `
      ".                          handle                             " ${editorLayout.gutterHandleHeight()}
      "menu                       .                                  " auto
      /minmax(max-content, 144px) ${editorLayout.gutterHandleWidth()}
    `,
    justifyContent: 'end',
  })
);

interface BlockDragHandleProps {
  readonly menuOpen?: boolean;
  readonly onChangeMenuOpen?: (newMenuOpen: boolean) => void;
  readonly isHidden?: boolean;
  readonly onDelete?: (() => void) | false;
  readonly onShowHide?: (action: 'show' | 'hide') => void;
}

export const BlockDragHandle = ({
  menuOpen = false,
  isHidden = false,
  onShowHide = noop,
  onChangeMenuOpen = noop,
  onDelete = noop,
}: BlockDragHandleProps): ReturnType<FC> => {
  const menuButton = (
    <button
      onClick={() => onDelete !== false && onChangeMenuOpen(!menuOpen)}
      css={{ gridArea: 'handle', cursor: 'grab' }}
    >
      <DragHandle />
    </button>
  );

  const showAction = useCallback(() => onShowHide('show'), [onShowHide]);
  const hideAction = useCallback(() => onShowHide('hide'), [onShowHide]);

  const showHideButton = isHidden ? (
    <MenuItem icon={<Show />} onSelect={showAction}>
      Show
    </MenuItem>
  ) : (
    <MenuItem icon={<Hide />} onSelect={hideAction}>
      Hide
    </MenuItem>
  );

  return (
    <div css={gridStyles()}>
      {menuOpen ? (
        menuButton
      ) : (
        <Tooltip trigger={menuButton}>
          <span
            css={css(p12Regular, { whiteSpace: 'nowrap', textAlign: 'center' })}
          >
            <strong css={css(p12Bold)}>Drag</strong> to move
            <br />
            <strong css={css(p12Bold)}>Click</strong> for options
          </span>
        </Tooltip>
      )}
      {/* onDelete is only false when disabled by the parent component */}
      {onDelete !== false && (
        <div css={{ gridArea: 'menu', zIndex: 1 }}>
          <MenuList root open={menuOpen} onChangeOpen={onChangeMenuOpen}>
            {showHideButton}

            <MenuItem icon={<Delete />} onSelect={onDelete}>
              Delete
            </MenuItem>
          </MenuList>
        </div>
      )}
    </div>
  );
};
