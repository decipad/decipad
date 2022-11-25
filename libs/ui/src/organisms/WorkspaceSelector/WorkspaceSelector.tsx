import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { IconButton, Tooltip } from '../../atoms';
import { Create } from '../../icons';
import { WorkspaceItem } from '../../molecules';
import { cssVar, smallScreenQuery } from '../../primitives';
import { WorkspaceButtonSelector } from './WorkspaceSelectorButton';

interface WorkspaceSelectorProps {
  readonly activeWorkspace: ComponentProps<typeof WorkspaceItem>;
  readonly allWorkspaces: ReadonlyArray<ComponentProps<typeof WorkspaceItem>>;
  readonly onCreateWorkspace?: () => void;
  readonly onClickWorkspace?: (id: string) => void;
}

export const WorkspaceSelector = ({
  activeWorkspace,
  allWorkspaces,
  onCreateWorkspace = noop,
  onClickWorkspace = noop,
}: WorkspaceSelectorProps): ReturnType<FC> => {
  return (
    <div css={workspaceSelectorStyles}>
      <div
        css={{
          margin: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          [smallScreenQuery]: {
            flexDirection: 'row',
            width: '100%',
          },
        }}
      >
        {allWorkspaces.map((thisWorkspace, i) => (
          <div key={i} css={workspaceAvatars}>
            <Tooltip
              side="right"
              variant="small"
              trigger={
                <WorkspaceButtonSelector
                  activeWorkspace={activeWorkspace}
                  thisWorkspace={thisWorkspace}
                  onClickWorkspace={onClickWorkspace}
                ></WorkspaceButtonSelector>
              }
            >
              {thisWorkspace.name}
            </Tooltip>
          </div>
        ))}
        <Tooltip
          side="right"
          variant="small"
          trigger={
            <div css={createWorkspaceButton}>
              <IconButton roundedSquare onClick={onCreateWorkspace}>
                <Create />
              </IconButton>
            </div>
          }
        >
          Create a new workspace
        </Tooltip>
      </div>
    </div>
  );
};

const workspaceSelectorStyles = css({
  width: '75px',
  overflowX: 'hidden',
  backgroundColor: cssVar('highlightColor'),
  display: 'inline-flex',
  flexShrink: 0,
  flexDirection: 'column',
  borderRight: `1px solid ${cssVar('strongerHighlightColor')}`,
  [smallScreenQuery]: {
    border: 0,
    borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,
    width: '100%',
    flexDirection: 'row',
    height: '75px',
  },
});

const workspaceAvatars = css({
  cursor: 'pointer',
  display: 'flex',
});

const createWorkspaceButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& button': {
    width: '34px',
    height: '34px',
  },
});
