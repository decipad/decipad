import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback } from 'react';
import { Avatar } from '../../atoms';
import { WorkspaceItem } from '../../molecules';
import { cssVar, smallScreenQuery } from '../../primitives';
import { useMouseEventNoEffect } from '../../utils/useMouseEventNoEffect';

interface WorkspaceSelectorButtonProps {
  readonly activeWorkspace: ComponentProps<typeof WorkspaceItem>;
  readonly thisWorkspace: ComponentProps<typeof WorkspaceItem>;
  readonly onClickWorkspace?: (id: string) => void;
}

export const WorkspaceButtonSelector = ({
  activeWorkspace,
  thisWorkspace,
  onClickWorkspace = noop,
}: WorkspaceSelectorButtonProps): ReturnType<FC> => {
  return (
    <div css={workspaceButtonWrapperStyles}>
      <span
        css={
          thisWorkspace.name === activeWorkspace.name &&
          workspaceIsSelectedStyles
        }
      />
      <button
        onClick={useMouseEventNoEffect(
          useCallback(() => {
            // Doing navigation programatically instead of using an <Anchor> component because <a>
            // inside of an <a> is semantically forbidden.
            onClickWorkspace(thisWorkspace.id);
          }, [thisWorkspace.id, onClickWorkspace])
        )}
      >
        <Avatar name={thisWorkspace.name} cursor={'pointer'} roundedSquare />
      </button>
    </div>
  );
};

const workspaceIsSelectedStyles = css({
  position: 'absolute',
  left: '-10px',
  top: '-2px',
  width: '4px',
  height: '34px',
  borderRadius: '2px',
  transform: 'translateY(2px)',
  backgroundColor: cssVar('droplineColor'),
  [smallScreenQuery]: {
    left: 0,
    top: '-10px',
    height: '4px',
    width: '30px',
    transform: 'translateX(2px)',
  },
});

const workspaceButtonWrapperStyles = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  width: '34px',
  height: '34px',
  cursor: 'pointer',
});
