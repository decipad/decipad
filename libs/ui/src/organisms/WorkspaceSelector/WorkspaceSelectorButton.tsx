import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { ComponentProps, FC, useCallback } from 'react';
import { Avatar } from '../../atoms';
import { WorkspaceItem } from '../../molecules';
import { cssVar } from '../../primitives';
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
      <span css={workspaceIsSelectedStyles} />
      <button
        onClick={useMouseEventNoEffect(
          useCallback(() => {
            // Doing navigation programatically instead of using an <Anchor> component because <a>
            // inside of an <a> is semantically forbidden.
            onClickWorkspace(thisWorkspace.id);
          }, [thisWorkspace.id, onClickWorkspace])
        )}
      >
        <Avatar
          name={thisWorkspace.name}
          cursor={'pointer'}
          greyedOut={thisWorkspace.name !== activeWorkspace.name}
          roundedSquare
        />
      </button>
    </div>
  );
};

const workspaceIsSelectedStyles = css({
  position: 'absolute',
  left: '-8px',
  top: '-2px',
  width: '4px',
  height: '34px',
  borderRadius: '2px',
  transform: 'translateY(2px)',
  backgroundColor: cssVar('droplineColor'),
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
