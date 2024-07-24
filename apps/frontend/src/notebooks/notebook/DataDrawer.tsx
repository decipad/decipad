import styled from '@emotion/styled';
import { FC } from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingNewVariable, setIsAddingNewVariable] = useNotebookState(
    notebookId,
    (state) =>
      [state.isAddingNewVariable, state.setIsAddingNewVariable] as const
  );

  if (!isAddingNewVariable) {
    return (
      <button
        onClick={() => {
          setIsAddingNewVariable(false);
        }}
      >
        Closing this
      </button>
    );
  }

  return (
    <DataDrawerWrapper>
      <button
        onClick={() => {
          setIsAddingNewVariable(false);
        }}
      >
        Closing this
      </button>
    </DataDrawerWrapper>
  );
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  height: '200px',
  zIndex: 60,
});
