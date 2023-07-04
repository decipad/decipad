/* eslint decipad/css-prop-named-variable: 0 */
import { Children, FC } from 'react';
import { InputField } from '../../atoms';
import { Search } from '../../icons';
import {
  sidebarColumnStyles,
  sidebarEllipsisStyles,
  sidebarPaddingStyles,
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
  sidebarTitleContainerStyles,
  sidebarTitleCountStyles,
  sidebarTitleFontStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps } from './types';

export const EditorSidebar: FC<EditorSidebarProps> = ({
  items,
  children,
  search,
  setSearch,
  sidebarTab,
  sidebarOpen,
}) => {
  const [variable, block] = Children.toArray(children);

  return (
    <div css={sidebarColumnStyles}>
      <div
        css={[
          sidebarWrapperStyles,
          !sidebarOpen
            ? {
                width: 0,
                padding: 0,
              }
            : { transition: 'width 300ms ease-in-out' },
        ]}
      >
        <div css={sidebarPaddingStyles}>
          <div css={sidebarTitleContainerStyles}>
            <span css={sidebarTitleFontStyles}>{sidebarTab}</span>
            <span
              css={[
                sidebarTitleCountStyles,
                sidebarTab === 'block' && { opacity: 0 },
              ]}
            >
              {items.length}
            </span>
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
              placeholder={
                sidebarTab === 'variable'
                  ? 'Search for variables...'
                  : 'Search for blocks...'
              }
            ></InputField>
          </div>
          <div css={sidebarEllipsisStyles}></div>
        </div>
        <div
          css={[
            sidebarPaddingStyles,
            {
              'div[role="menu"]': {
                padding: 0,
              },
            },
            {
              paddingBottom: 100,
            },
          ]}
        >
          {sidebarTab === 'variable' ? (
            variable
          ) : sidebarTab === 'block' ? (
            block
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
};
