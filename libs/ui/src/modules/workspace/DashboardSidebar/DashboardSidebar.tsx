/* eslint decipad/css-prop-named-variable: 0 */
import { FC, useCallback, useMemo, useState } from 'react';
import {
  CreateSectionMutation,
  Workspace,
  useWorkspacePermission,
} from '@decipad/graphql-client';

import { smallScreenQuery } from '../../../primitives';

import * as Styled from './styles';

import { WorkspaceMenu } from '../WorkspaceMenu/WorkspaceMenu';
import { WorkspaceSelector } from '../WorkspaceSelector/WorkspaceSelector';

import { Drawer } from 'vaul';
import useMediaQuery from '../../../hooks/useMediaQuery';
import { useLocalStorage } from '@decipad/react-utils';
import { WorkspaceNavigation } from '../WorkspaceNavigation/WorkspaceNavigation';
import { WorkspaceAccount } from '../WorkspaceAccount/WorkspaceAccount';

export type Section = {
  id: string;
  name: string;
  color: string;
};

export type SectionRecord = {
  name: string;
  color: string;
  workspaceId: string;
};

export type WorkspaceMeta = Pick<
  Workspace,
  'id' | 'name' | 'membersCount' | 'isPremium'
> & {
  readonly sections: Section[];
} & {
  readonly isSelected: boolean;
};

type DashboardSidebarProps = {
  readonly name: string | undefined;
  readonly email: string | undefined;
  readonly workspaces: WorkspaceMeta[];
  readonly onCreateWorkspace: () => void;
  readonly onNavigateWorkspace: (id: string) => void;
  readonly onDeleteSection: (sectionId: string) => void;
  readonly onCreateSection: (
    record: SectionRecord
  ) => Promise<void | CreateSectionMutation | undefined>;
  readonly onUpdateSection: (
    record: SectionRecord & { sectionId: string }
  ) => Promise<any>;
  readonly onShowFeedback: () => void;
  readonly onLogout: () => void;
};

export const DashboardSidebar = ({
  ...props
}: DashboardSidebarProps): ReturnType<FC> => {
  const { workspaces, onNavigateWorkspace, onCreateWorkspace } = props;

  const activeWorkspace = useMemo(
    () => workspaces.find((workspace) => workspace.isSelected) ?? workspaces[0],
    [workspaces]
  );

  const permission = useWorkspacePermission(activeWorkspace.id);

  const showAdminSettings = permission === 'ADMIN';

  const SELECTED_WORKSPACE_KEY = 'selectedWorkspace';

  const isMobile = useMediaQuery(smallScreenQuery);
  const [snap, setSnap] = useState<number | string | null>(1);

  const [, setSelectedWorkspace] = useLocalStorage(SELECTED_WORKSPACE_KEY, '');

  const handleSelectWorkspace = useCallback(
    (id: string) => {
      setSelectedWorkspace(id);
      onNavigateWorkspace(id);
    },
    [setSelectedWorkspace, onNavigateWorkspace]
  );

  const calculatedSnap = useMemo(
    () => workspaces.length * 52 + 240,
    [workspaces.length]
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
                {/* <MobileWorkspaceSelector {...props} isCollapsed={snap !== 1} /> */}
                {snap === 1 ? (
                  <WorkspaceSelector
                    name={activeWorkspace.name}
                    membersCount={activeWorkspace.membersCount ?? 1}
                    isPremium={!!activeWorkspace.isPremium}
                    MenuComponent={
                      <WorkspaceMenu
                        workspaces={workspaces}
                        onCreateWorkspace={onCreateWorkspace}
                        onSelectWorkspace={handleSelectWorkspace}
                      />
                    }
                  />
                ) : (
                  <WorkspaceMenu
                    workspaces={workspaces}
                    onCreateWorkspace={onCreateWorkspace}
                    onSelectWorkspace={handleSelectWorkspace}
                  />
                )}

                <WorkspaceNavigation
                  {...props}
                  activeWorkspace={activeWorkspace}
                  showAdminSettings={showAdminSettings}
                />
                <Styled.Separator />
                <WorkspaceAccount />
              </Styled.SidebarWrapper>
            </Styled.DrawerContainer>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Styled.SidebarWrapper>
      <WorkspaceSelector
        name={activeWorkspace.name}
        membersCount={activeWorkspace.membersCount ?? 1}
        isPremium={!!activeWorkspace.isPremium}
        MenuComponent={
          <WorkspaceMenu
            workspaces={workspaces}
            onCreateWorkspace={onCreateWorkspace}
            onSelectWorkspace={handleSelectWorkspace}
          />
        }
      />
      <Styled.Separator />
      <WorkspaceNavigation
        {...props}
        activeWorkspace={activeWorkspace}
        showAdminSettings={showAdminSettings}
      />
      <Styled.Separator />
      <WorkspaceAccount />
    </Styled.SidebarWrapper>
  );
};
