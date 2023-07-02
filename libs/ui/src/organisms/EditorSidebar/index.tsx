/* eslint decipad/css-prop-named-variable: 0 */
import { FC, useCallback, useState } from 'react';
import { InputField, SegmentButtons } from '../../atoms';
import { Formula, Plus, Search } from '../../icons';
import {
  sidebarColumnStyles,
  sidebarEllipsisStyles,
  sidebarPaddingStyles,
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
  sidebarSegmentButtonsStyles,
  sidebarTitleContainerStyles,
  sidebarTitleCountStyles,
  sidebarTitleFontStyles,
  sidebarToggleStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps } from './types';

export const EditorSidebar: FC<EditorSidebarProps> = ({
  items,
  children,
  search,
  setSearch,
}) => {
  const [open, setOpen] = useState(true);
  const toggleOpen = useCallback(() => {
    setOpen(!open);
  }, [open]);
  return (
    <div css={sidebarColumnStyles}>
      <div css={sidebarSegmentButtonsStyles(open)}>
        <SegmentButtons
          lastBorder={false}
          side={'left'}
          buttons={[
            {
              children: (
                <div css={sidebarToggleStyles}>
                  <Plus />
                </div>
              ),
              tooltip: 'Add new block',
              testId: 'blocks',
              visible: true,
              disabled: false,
              onClick: toggleOpen,
            },
            {
              children: (
                <div css={sidebarToggleStyles}>
                  <Formula />
                </div>
              ),
              tooltip: 'Re-use formulas & numbers',
              testId: 'variables',
              visible: true,
              disabled: false,
              selected: true,
              onClick: toggleOpen,
            },
          ]}
        />
      </div>

      <div
        css={[
          sidebarWrapperStyles,
          !open
            ? {
                width: 0,
                padding: 0,
              }
            : { transition: 'width 300ms ease-in-out' },
        ]}
      >
        <div css={sidebarPaddingStyles}>
          <div css={sidebarTitleContainerStyles}>
            <span css={sidebarTitleFontStyles}>Variables</span>
            <span css={sidebarTitleCountStyles}>{items.length}</span>
          </div>
          <div css={sidebarEllipsisStyles}></div>
        </div>
        <div css={sidebarPaddingStyles}>
          <div css={sidebarSearchBoxStyles}>
            <div css={sidebarSearchIconStyles}>
              <Search />
            </div>
            <InputField
              value={search}
              onChange={(newValue) => {
                setSearch(newValue.toLocaleLowerCase());
              }}
              small
              placeholder="Search for variables, tables, charts..."
            ></InputField>
          </div>
          <div css={sidebarEllipsisStyles}></div>
        </div>
        <div css={sidebarPaddingStyles}>{children}</div>
      </div>
    </div>
  );
};
