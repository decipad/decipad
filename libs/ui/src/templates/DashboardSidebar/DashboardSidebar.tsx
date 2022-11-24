import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import {
  WorkspaceNavigation,
  WorkspaceOptions,
  WorkspaceSelector,
} from '../../organisms';
import { smallestDesktop } from '../../primitives';
import { dashboard } from '../../styles';

const mobileQuery = `@media (max-width: ${smallestDesktop.portrait.width}px)`;

const dashboardSidebarStyles = css({
  padding: `${dashboard.topPadding}`,

  display: 'grid',
  gridTemplateRows: '[switcher] auto [navigation] 1fr',
  rowGap: '20px',
  [mobileQuery]: {
    padding: `${dashboard.topPadding} 24px 0px`,
  },
});

const dashboardMainSidebarStyles = css({
  display: 'grid',
  gridTemplateColumns: '[workspaceselector] auto [action] 1fr',
  columnGap: '20px',
});

type DashboardSidebarProps = ComponentProps<typeof WorkspaceOptions> & {
  readonly onPointerEnter?: () => void;
};

export const DashboardSidebar = ({
  onPointerEnter,
  ...props
}: DashboardSidebarProps): ReturnType<FC> => {
  return (
    <div css={dashboardMainSidebarStyles} onPointerEnter={onPointerEnter}>
      <div css={{ gridColumn: 'workspaceselector', display: 'grid' }}>
        <WorkspaceSelector {...props}></WorkspaceSelector>
      </div>
      <div
        css={[
          { gridColumn: 'action', display: 'grid' },
          dashboardSidebarStyles,
        ]}
      >
        <div css={{ gridRow: 'navigation', display: 'grid' }}>
          <WorkspaceNavigation {...props} />
        </div>
        <div css={{ gridRow: 'switcher', display: 'grid' }}>
          <WorkspaceOptions {...props} />
        </div>
      </div>
    </div>
  );
};
