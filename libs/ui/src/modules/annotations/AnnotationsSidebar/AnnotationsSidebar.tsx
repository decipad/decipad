/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint decipad/css-prop-named-variable: 0 */

import { Children, FC, useState } from 'react';

import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '../../../shared';
import {
  sidebarColumnStyles,
  sidebarContentStyles,
  sidebarWrapperStyles,
} from './styles';
import { EditorSidebarProps, SelectedTab } from './types';
import { css } from '@emotion/react';
import { deciOverflowYStyles } from 'libs/ui/src/styles/scrollbars';

const AVAILABLE_TABS: SelectedTab[] = ['comment', 'scenario'];

const getTriggerMetaForTab = (tab: SelectedTab) => {
  switch (tab) {
    case 'comment':
      return {
        tooltip: 'Add comments',
        label: 'Comments',
      };
    case 'scenario':
      return {
        tooltip: 'Add scenarios',
        label: 'Scenarios',
      };
    default:
      return {
        tooltip: tab,
        label: tab,
      };
  }
};

export const AnnotationsSidebar: FC<EditorSidebarProps> = ({ children }) => {
  const [comment, scenario] = Children.toArray(children);
  const [activeTab, setActiveTab] = useState<SelectedTab>('block');

  return (
    <div css={sidebarColumnStyles} data-testid="annotations-sidebar">
      <TabsRoot
        styles={sidebarWrapperStyles}
        defaultValue={activeTab}
        onValueChange={(newValue: string) => {
          if (AVAILABLE_TABS.includes(newValue as SelectedTab)) {
            setActiveTab(newValue as SelectedTab);
          } else {
            console.warn('Invalid tab value:', newValue);
          }
        }}
      >
        <div css={sidebarContentStyles}>
          <TabsList fullWidth>
            {AVAILABLE_TABS.map((tab) => {
              const { label, tooltip } = getTriggerMetaForTab(tab);
              return (
                <TabsTrigger
                  name={tab}
                  key={label}
                  testId={`sidebar-${label}`}
                  trigger={{
                    label,
                    tooltip,
                    disabled: false,
                  }}
                />
              );
            })}
          </TabsList>

          <div
            css={css([
              deciOverflowYStyles,
              {
                width: '100%',
                overflowY: 'auto',
                overflowX: 'hidden',
              },
              {
                '& > div > div[role="menu"]': {
                  margin: '-16px -8px',
                  gridTemplateColumns: '1fr',
                },
              },
            ])}
          >
            <TabsContent name="comment">{comment}</TabsContent>
            <TabsContent name="scenario">{scenario}</TabsContent>
          </div>
        </div>
      </TabsRoot>
    </div>
  );
};
