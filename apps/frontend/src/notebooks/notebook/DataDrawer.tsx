import styled from '@emotion/styled';
import { FC, useMemo } from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';
import { createEditor } from 'slate';
import { withReact } from 'slate-react';

const OpenDataDrawer: FC = () => {
  const codeEditor = useMemo(() => withReact(createEditor()), []);

  return (
    <DataDrawerWrapper>
      <input type="text" placeholder="varname here" />

      <button>Submit</button>
    </DataDrawerWrapper>
  );
};

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [isAddingNewVariable, setIsAddingNewVariable] = useNotebookState(
    notebookId,
    (state) =>
      [state.isAddingNewVariable, state.setIsAddingNewVariable] as const
  );

  if (!isAddingNewVariable) {
    return null;
  }

  return <OpenDataDrawer />;
};

const DataDrawerWrapper = styled.div({
  display: 'flex',
  height: '200px',
});
