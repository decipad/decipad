/* eslint-disable decipad/css-prop-named-variable */
import { assert, noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Children, FC, ReactNode } from 'react';
import { componentCssVars, cssVar, p12Medium } from '../../../primitives';
import { MenuItem, MenuList, Tooltip } from '../../../shared';
import { editorLayout } from '../../../styles';
import { hideOnPrint } from '../../../styles/editor-layout';

const gridStyles = css({
  display: 'grid',
  gridTemplateAreas: `
      ". plus handle"
      "menu . ."
    `,
  gridTemplateRows: `
      ${editorLayout.gutterHandleHeight()}
      auto
    `,
  gridTemplateColumns: `
      minmax(max-content, 144px)
      ${editorLayout.gutterHandleWidth()}
    `,
  justifyContent: 'end',
});

const handleButtonStyle = css({
  borderRadius: '6px',
  background: cssVar('backgroundMain'),

  ':hover': {
    background: cssVar('backgroundDefault'),
  },
});

export const handleStyle = css(handleButtonStyle, {
  gridArea: 'handle',
  cursor: 'grab',
  height: '20px',
  width: '20px',
  padding: '1px',
  color: cssVar('iconColorHeavy'),
  marginLeft: '2px',

  '> svg': {
    height: '100%',
  },
});

export interface BlockDragHandleProps {
  readonly children?: ReactNode;

  readonly menuOpen: boolean;
  readonly onChangeMenuOpen: (newMenuOpen: boolean) => void;

  /**
   * The primary button.
   */
  readonly MainButton: ReactNode;

  /**
   * Displayed to the left of the drag handle.
   */
  readonly LeftButton: ReactNode;
}

// eslint-disable-next-line complexity
export const BlockDragHandle = ({
  children,
  menuOpen,

  MainButton,
  LeftButton,

  onChangeMenuOpen = noop,
}: BlockDragHandleProps): ReturnType<FC> => {
  const childrenArray = Children.toArray(children);
  assert(childrenArray.length > 0, 'Must have at least one child.');

  const menuItems = childrenArray.slice(0, childrenArray.length - 1);
  const lastMenuItem = childrenArray[childrenArray.length - 1];

  return (
    <div css={[gridStyles, hideOnPrint]}>
      {LeftButton}

      <Tooltip
        trigger={
          <div
            data-testid="drag-handle"
            onClick={() => onChangeMenuOpen(!menuOpen)}
            css={handleStyle}
            tabIndex={-1}
          >
            {
              <MenuList
                root
                open={menuOpen}
                onChangeOpen={onChangeMenuOpen}
                trigger={<span>{MainButton}</span>}
                dropdown
                side="left"
              >
                {menuItems}
                <MenuItem disabled>
                  <hr css={{ color: cssVar('backgroundDefault') }} />
                </MenuItem>
                {lastMenuItem}
              </MenuList>
            }
          </div>
        }
        side="bottom"
        hoverOnly
      >
        <span
          css={css([
            p12Medium,
            { color: componentCssVars('TooltipText') },
            { whiteSpace: 'nowrap', textAlign: 'center' },
          ])}
        >
          <strong css={[p12Medium, { color: componentCssVars('TooltipText') }]}>
            Drag
          </strong>{' '}
          to move
          <br />
          <strong css={[p12Medium, { color: componentCssVars('TooltipText') }]}>
            Click
          </strong>{' '}
          for options
        </span>
      </Tooltip>
    </div>
  );
};

