/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint decipad/css-prop-named-variable: 0 */
import { isFlagEnabled } from '@decipad/feature-flags';
import { Children, FC } from 'react';
import { InputField, SegmentButtons, SidebarIcon } from '../../atoms';
import { AreaChart, Formula, Plus, Search, Snapshot } from '../../icons';
import { shortAnimationDuration } from '../../primitives';
import {
  sidebarColumnStyles,
  sidebarEllipsisStyles,
  sidebarPaddingStyles,
  sidebarSearchBoxStyles,
  sidebarSearchIconStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps, SelectedTab } from './types';

const availableTabs: SelectedTab[] = ['block', 'variable'];

if (isFlagEnabled('SNAPSHOTS_SIDE_BAR')) {
  availableTabs.push('snapshots');
}

const getMetaForTab = (tab: SelectedTab) => {
  switch (tab) {
    case 'variable':
      return {
        tooltip: 'Re-use data and variables',
        children: <SidebarIcon description="Data" icon={<AreaChart />} />,
        searchTextbox: 'Search for variables...',
      };
    case 'block':
      return {
        tooltip: 'Insert new blocks',
        children: <SidebarIcon description="Insert" icon={<Plus />} />,
        searchTextbox: 'Search for blocks...',
      };
    case 'snapshots':
      return {
        tooltip: 'Snapshots',
        children: <SidebarIcon description="Snapshots" icon={<Snapshot />} />,
        showSearchBlock: null,
      };
    default:
      return {
        tooltip: tab,
        children: <SidebarIcon description={tab} icon={<Formula />} />,
      };
  }
};

export const EditorSidebar: FC<EditorSidebarProps> = ({
  children,
  search,
  setSearch,
  sidebarTab,
  setSidebarTab,
  sidebarOpen,
}) => {
  if (Children.count(children) !== 3) {
    throw new Error('Should receive three children exactly');
  }

  const [variable, block, snapshots] = Children.toArray(children);
  const searchTextBox = getMetaForTab(sidebarTab).searchTextbox;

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
            : { transition: `width ${shortAnimationDuration} ease-in-out` },
        ]}
      >
        <div css={[sidebarPaddingStyles, { paddingTop: 0 }]}>
          <SegmentButtons
            hideDivider
            variant="transparent"
            buttons={availableTabs.map((tab) => {
              const { tooltip, children: buttonChildren } = getMetaForTab(tab);
              return {
                children: (
                  <div css={{ svg: { height: '24px', width: '24px' } }}>
                    {buttonChildren}
                  </div>
                ),
                onClick: () => setSidebarTab(tab),
                tooltip,
                testId: `sidebar-${tab}`,
                selected: sidebarTab === tab,
              };
            })}
          />
        </div>
        {searchTextBox && (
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
                size="smallfull"
                placeholder={searchTextBox}
              ></InputField>
            </div>
            <div css={sidebarEllipsisStyles}></div>
          </div>
        )}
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
          ) : sidebarTab === 'snapshots' ? (
            snapshots
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
};
