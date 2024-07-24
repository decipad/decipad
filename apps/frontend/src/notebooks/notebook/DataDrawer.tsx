import { useNotebookState } from '@decipad/notebook-state';
import styled from '@emotion/styled';
import { FC } from 'react';
import { useNotebookRouterId } from './hooks';

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingNewVariable] = useNotebookState(notebookId, (state) => [
    state.isAddingNewVariable,
  ]);

  if (!isAddingNewVariable) {
    return null;
  }

  return <DataDrawerWrapper></DataDrawerWrapper>;
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  height: '200px',
});
