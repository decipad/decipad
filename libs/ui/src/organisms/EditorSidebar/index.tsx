/* eslint decipad/css-prop-named-variable: 0 */
import { Children, FC, useCallback, useState } from 'react';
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
import { EditorSidebarProps, SelectedTab } from './types';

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
  const [tab, setTab] = useState<SelectedTab>('block');
  const [variable, block] = Children.toArray(children);

  const onClickFor = useCallback(
    (forTab: SelectedTab) => {
      if (!open) {
        toggleOpen();
        setTab(forTab);
      } else if (tab === forTab) {
        toggleOpen();
      } else {
        setTab(forTab);
      }
    },
    [open, tab, toggleOpen]
  );

  return (
    <aside css={sidebarColumnStyles}>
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
              selected: open && tab === 'block',
              onClick: () => onClickFor('block'),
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
              selected: open && tab === 'variable',
              onClick: () => onClickFor('variable'),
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
            <span css={sidebarTitleFontStyles}>{tab}</span>
            <span
              css={[sidebarTitleCountStyles, tab === 'block' && { opacity: 0 }]}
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
                tab === 'variable'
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
          ]}
        >
          {tab === 'variable' ? variable : tab === 'block' ? block : <></>}
        </div>
      </div>
    </aside>
  );
};
