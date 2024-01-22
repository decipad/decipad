/* eslint decipad/css-prop-named-variable: 0 */
import { useWorkspacePermission } from '@decipad/graphql-client';
import { ComponentProps, FC, useMemo, useState } from 'react';
import { AccountAvatar } from '../../molecules';

import * as Styled from './styles';

import {
  AccountMenu,
  MobileWorkspaceSelector,
  WorkspaceLogo,
  WorkspaceNavigation,
  WorkspaceOptions,
  WorkspaceSelector,
} from '../../organisms';

import { smallScreenQuery } from '../../primitives';

import { Drawer } from 'vaul';
import useMediaQuery from '../../hooks/useMediaQuery';

type DashboardSidebarProps = ComponentProps<typeof WorkspaceOptions> &
  Pick<ComponentProps<typeof AccountAvatar>, 'name'> &
  Omit<ComponentProps<typeof AccountMenu>, 'onOpenSettings'> &
  Pick<
    ComponentProps<typeof WorkspaceNavigation>,
    | 'onDeleteSection'
    | 'onCreateSection'
    | 'onUpdateSection'
    | 'showFeedback'
    | 'activeWorkspace'
  >;

export const DashboardSidebar = ({
  ...props
}: DashboardSidebarProps): ReturnType<FC> => {
  const permission = useWorkspacePermission(props.activeWorkspace.id);
  const showSettingsAndMembers = permission === 'ADMIN';
  const isMobile = useMediaQuery(smallScreenQuery);
  const [snap, setSnap] = useState<number | string | null>(1);

  const calculatedSnap = useMemo(
    () => props.allWorkspaces.length * 52 + 144,
    [props.allWorkspaces.length]
  );

  if (isMobile) {
    return (
      <Drawer.Root
        shouldScaleBackground
        snapPoints={[`${calculatedSnap}px`, 1]}
        activeSnapPoint={snap}
        setActiveSnapPoint={setSnap}
      >
        <Drawer.Trigger asChild>
          <Styled.ToggleButton>Open Menu {calculatedSnap}</Styled.ToggleButton>
        </Drawer.Trigger>
        <Drawer.Portal>
          {/* <Drawer.Overlay /> */}
          <Drawer.Content
            css={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              padding: '24px 0px 0px',
              height: '100vh',
            }}
          >
            <Styled.DrawerContainer>
              <Styled.SidebarWrapper>
                <MobileWorkspaceSelector {...props} isCollapsed={snap !== 1} />

                <WorkspaceNavigation
                  {...props}
                  enableSettingsAndMembers={showSettingsAndMembers}
                />
              </Styled.SidebarWrapper>
            </Styled.DrawerContainer>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Styled.SidebarWrapper>
      <WorkspaceLogo {...props} />
      <WorkspaceSelector {...props} />
      <WorkspaceNavigation
        {...props}
        enableSettingsAndMembers={showSettingsAndMembers}
      />
    </Styled.SidebarWrapper>
  );
};
