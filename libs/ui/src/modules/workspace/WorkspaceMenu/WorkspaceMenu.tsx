import { FC } from 'react';

import { noop } from '@decipad/utils';
import { WorkspaceItem } from '../WorkspaceItem/WorkspaceItem';
import { WorkspaceItemCreate } from '../WorkspaceItemCreate/WorkspaceItemCreate';

import * as Styled from './styles';
import { WorkspaceMeta } from '../DashboardSidebar/DashboardSidebar';

interface WorkspaceMenuProps {
  readonly workspaces: WorkspaceMeta[];
  readonly onCreateWorkspace: () => void;
  readonly onSelectWorkspace: (id: string) => void;
}

export const WorkspaceMenu = ({
  workspaces,
  onCreateWorkspace = noop,
  onSelectWorkspace = noop,
}: WorkspaceMenuProps): ReturnType<FC> => {
  return (
    <Styled.MenuWrapper>
      <Styled.MenuHeader>Workspaces</Styled.MenuHeader>

      {workspaces.map((workspace) => (
        <WorkspaceItem
          key={workspace.id}
          onSelect={onSelectWorkspace}
          name={workspace.name}
          id={workspace.id}
          membersCount={workspace.membersCount ?? 1}
          isPremium={!!workspace.isPremium}
          isActive={workspace.isSelected}
        />
      ))}

      <WorkspaceItemCreate key="create-new" onClick={onCreateWorkspace} />
    </Styled.MenuWrapper>
  );
};
