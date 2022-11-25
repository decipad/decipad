import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import {
  WorkspaceNavigation,
  WorkspaceOptions,
  WorkspaceSelector,
} from '../../organisms';
import { cssVar, smallScreenQuery } from '../../primitives';
import { dashboard } from '../../styles';

const dashboardSidebarStyles = css({
  padding: dashboard.topPadding,

  display: 'grid',
  gridTemplateRows: '[switcher] auto [navigation] 1fr',
  rowGap: '20px',
  borderLeft: `1px solid ${cssVar('strongerHighlightColor')}`,
  borderTopLeftRadius: '20px',
  borderBottomLeftRadius: '20px',
  backgroundColor: cssVar('backgroundColor'),
  [smallScreenQuery]: {
    padding: `${dashboard.topPadding} 24px 0px`,
  },
});

const dashboardPartHideOnMobile = css({
  [smallScreenQuery]: {
    display: 'none',
  },
});

const dashboardMainSidebarStyles = css({
  display: 'grid',
  backgroundColor: cssVar('highlightColor'),

  gridTemplateColumns: '[workspaceselector] auto [action] 1fr',
  [smallScreenQuery]: {
    display: 'flex',
    gap: '20px',
  },
});

const workspaceSwitcherStyles = css({
  gridColumn: 'workspaceselector',

  display: 'grid',
  [smallScreenQuery]: {
    display: 'inline-flex',
    gridColumn: 'initial',
    width: '100%',
  },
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
      <div css={workspaceSwitcherStyles}>
        <WorkspaceSelector {...props}></WorkspaceSelector>
      </div>
      <div
        css={[
          {
            gridColumn: 'action',
            display: 'grid',
          },
          dashboardSidebarStyles,
          dashboardPartHideOnMobile,
          { padding: '12px 16px' },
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
