import { useLocalStorage } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback } from 'react';
import { WorkspaceMenu } from '..';
import { Avatar } from '../../atoms';
import { Caret } from '../../icons';
import { cssVar, mediumShadow, p18Regular } from '../../primitives';
import * as Popover from '@radix-ui/react-popover';

type WorkspaceSelectorProps = ComponentProps<typeof WorkspaceMenu>;

const SELECTED_WORKSPACE_KEY = 'selectedWorkspace';

export const WorkspaceSelector = (
  props: WorkspaceSelectorProps
): ReturnType<FC> => {
  const [, setSelectedWorkspace] = useLocalStorage(SELECTED_WORKSPACE_KEY, '');

  const { onCreateWorkspace } = props;

  const createWorkspaceAndHideMenu = useCallback(() => {
    onCreateWorkspace?.();
  }, [onCreateWorkspace, hideMenu]);

  const saveWorkspaceAndHideMenu = useCallback(
    (id: string) => {
      setSelectedWorkspace(id);
    },
    [hideMenu, setSelectedWorkspace]
  );

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <div css={containerStyles} data-testid="workspace-selector-button">
          <div css={nameStyles}>
            <span css={avatarStyles}>
              <Avatar
                useSecondLetter={false}
                name={props.activeWorkspace.name}
              />
            </span>
            <span css={nameTextStyles}>
              <strong>{props.activeWorkspace.name}</strong>
            </span>
          </div>
          <span css={arrowDownButtonStyles}>
            <Caret variant="down" />
          </span>
        </div>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={5}>
          <div css={workspaceSelectorStyles}>
            <WorkspaceMenu
              Heading="h1"
              allWorkspaces={props.allWorkspaces}
              onCreateWorkspace={createWorkspaceAndHideMenu}
              onWorkspaceNavigate={saveWorkspaceAndHideMenu}
              activeWorkspace={props.activeWorkspace}
            />
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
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
});

const containerStyles = css({
  position: 'relative',
  display: 'flex',
  padding: '8px',
  cursor: 'pointer',
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  justifyContent: 'space-between',
});

const nameStyles = css({
  maxWidth: '276px',
  display: 'flex',
  gap: 12,
});

const nameTextStyles = css(p18Regular, {
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

const arrowDownButtonStyles = css({
  backgroundColor: cssVar('borderDefault'),
  borderRadius: '50%',
  height: '24px',
  width: '24px',
  padding: '2px',
  flexShrink: 0,
});

const avatarStyles = css({
  height: 24,
  width: 24,
});
