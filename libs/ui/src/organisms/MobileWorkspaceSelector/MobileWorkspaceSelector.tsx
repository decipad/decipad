import { useLocalStorage } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback } from 'react';
import { WorkspaceMenu } from '..';
import { cssVar, mediumShadow, smallScreenQuery } from '../../primitives';
import { WorkspaceItem } from '../../molecules';
import { noop } from '@decipad/utils';

type MobileWorkspaceSelectorProps =
  | ComponentProps<typeof WorkspaceMenu> & { isCollapsed: boolean };
const SELECTED_WORKSPACE_KEY = 'selectedWorkspace';

export const MobileWorkspaceSelector = (
  props: MobileWorkspaceSelectorProps
): ReturnType<FC> => {
  const [, setSelectedWorkspace] = useLocalStorage(SELECTED_WORKSPACE_KEY, '');

  const { onCreateWorkspace } = props;

  const createWorkspaceAndHideMenu = useCallback(() => {
    onCreateWorkspace?.();
  }, [onCreateWorkspace]);

  const saveWorkspaceAndHideMenu = useCallback(
    (id: string) => {
      setSelectedWorkspace(id);
    },
    [setSelectedWorkspace]
  );

  return (
    <div css={workspaceSelectorStyles}>
      {props.isCollapsed ? (
        <WorkspaceMenu
          Heading="h1"
          allWorkspaces={props.allWorkspaces}
          onCreateWorkspace={createWorkspaceAndHideMenu}
          onWorkspaceNavigate={saveWorkspaceAndHideMenu}
          activeWorkspace={props.activeWorkspace}
        />
      ) : (
        <WorkspaceItem
          key={props.activeWorkspace.id}
          onWorkspaceNavigate={noop}
          {...props.activeWorkspace}
          isActive={true}
        />
      )}
    </div>
  );
};

const workspaceSelectorStyles = css({
  position: 'absolute',
  minWidth: '256px',
  width: 'max-content',
  maxWidth: '50vw',
  top: '60px',
  left: '8px',
  zIndex: 2,
  backgroundColor: cssVar('backgroundMain'),
  border: `1px solid ${cssVar('borderDefault')}`,

  boxShadow: `0px 3px 24px -4px ${mediumShadow.rgba}`,
  borderRadius: '16px',
  overflow: 'hidden',

  [smallScreenQuery]: {
    position: 'static',
    width: '100%',
  },
});
