/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint decipad/css-prop-named-variable: 0 */
import { SearchFieldWithDropdown } from 'libs/ui/src/shared/molecules';
import { FC } from 'react';
import { Close, MagnifyingGlass } from '../../../icons';
import { TabsContent, TabsRoot } from '../../../shared';
import {
  sidebarColumnStyles,
  sidebarContentStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps } from './types';
import { css } from '@emotion/react';
import { EditorSidebarTab } from '@decipad/editor-types';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useNotebookMetaData } from '@decipad/react-contexts';

const AVAILABLE_TABS: EditorSidebarTab[] = isFlagEnabled('NAV_SIDEBAR')
  ? ['block', 'format']
  : ['block', 'variable', 'format'];

export const EditorSidebar: FC<EditorSidebarProps> = ({
  selectedTab,
  onSelectTab,
  children,
  search,
  setSearch,
}) => {
  const [variable, block, format] = children;
  const { setSidebar } = useNotebookMetaData();

  return (
    <div css={sidebarColumnStyles} data-testid="editor-sidebar">
      <TabsRoot
        styles={sidebarWrapperStyles}
        defaultValue={selectedTab}
        onValueChange={(newValue: string) => {
          if (AVAILABLE_TABS.includes(newValue as EditorSidebarTab)) {
            onSelectTab(newValue as EditorSidebarTab);
          } else {
            console.warn('Invalid tab value:', newValue);
          }
        }}
      >
        <div css={sidebarContentStyles}>
          <div className="w-full flex items-center justify-between text-sm">
            <h3 className="font-medium">Context editing</h3>
            <div
              className="cursor-pointer w-7 h-7 flex items-center justify-center hover:bg-gray-100 rounded-md"
              onClick={() => setSidebar({ type: 'closed' })}
            >
              <Close width={16} height={16} />
            </div>
          </div>

          {selectedTab !== 'format' && (
            <SearchFieldWithDropdown
              searchTerm={search}
              onSearchChange={(newValue) => {
                setSearch(newValue.toLocaleLowerCase());
              }}
              placeholder={
                selectedTab === 'variable'
                  ? 'Search for variables...'
                  : 'Search for blocks...'
              }
              icon={<MagnifyingGlass />}
            />
          )}

          <div css={tabWrapperStyles}>
            <TabsContent name="variable">{variable}</TabsContent>
            <TabsContent name="block">{block}</TabsContent>
            <TabsContent name="format">{format}</TabsContent>
          </div>
        </div>
      </TabsRoot>
    </div>
  );
};

const tabWrapperStyles = css(deciOverflowYStyles, {
  width: '100%',
  overflowY: 'auto',
  overflowX: 'hidden',

  '& > div > div[role="menu"]': {
    margin: '-16px -8px',
    gridTemplateColumns: '1fr',
  },
});
