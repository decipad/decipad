import { noop } from '@decipad/utils';
import { ComponentProps, FC, useCallback } from 'react';
import { Avatar } from '../../atoms';
import { WorkspaceItem } from '../../molecules';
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
  );
};
