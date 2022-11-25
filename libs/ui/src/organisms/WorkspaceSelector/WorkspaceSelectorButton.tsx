import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback } from 'react';
import { Avatar } from '../../atoms';
import { WorkspaceItem } from '../../molecules';
import { purple300, smallScreenQuery } from '../../primitives';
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
          thisWorkspace.id === activeWorkspace.id && workspaceIsSelectedStyles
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
  top: '3px',
  width: '4px',
  height: '24px',
  borderTopRightRadius: '4px',
  borderBottomRightRadius: '4px',
  transform: 'translateY(2px)',
  backgroundColor: purple300.rgb,
  [smallScreenQuery]: {
    left: 0,
    top: '-10px',
    height: '4px',
    width: '30px',
    transform: 'translateX(2px)',
  },
});

const workspaceButtonWrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',

  minWidth: '16px',
  minHeight: '16px',
  maxWidth: '32px',
  maxHeight: '32px',
});
