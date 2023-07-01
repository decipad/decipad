/* eslint decipad/css-prop-named-variable: 0 */
import { FC, useCallback, useState } from 'react';
import { InputField } from '../../atoms';
import { Search, SidebarOpen } from '../../icons';
import {
  sidebarColumnStyles,
  sidebarEllipsisStyles,
  sidebarPaddingStyles,
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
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
      <div css={sidebarToggleStyles} onClick={toggleOpen}>
        <SidebarOpen />
      </div>
      <div css={[sidebarWrapperStyles, !open && { width: 0 }]}>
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
