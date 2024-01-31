import { css } from '@emotion/react';
import { Plus } from '../../../icons';
import * as Styled from './styles';

type WorkspaceItemCreateProps = {
  readonly onClick: () => void;
};

export const WorkspaceItemCreate: React.FC<WorkspaceItemCreateProps> = ({
  onClick,
}) => {
  return (
    <Styled.Button data-testid="create-workspace-button" onClick={onClick}>
      <span css={addWorkspacePlusStyles}>
        <Plus />
      </span>
      Create workspace
    </Styled.Button>
  );
};

const addWorkspacePlusStyles = css({
  height: 16,
  width: 16,
  padding: 4,
});
