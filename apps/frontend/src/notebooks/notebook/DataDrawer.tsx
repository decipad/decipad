import styled from '@emotion/styled';
import { FC, useMemo } from 'react';
import { useNotebookRouterId } from './hooks';
import { useNotebookState } from '@decipad/notebook-state';
import {
  DataTabValue,
  createMyPlateDataTabEditor,
} from '@decipad/editor-types';
import { Plate, PlateContent } from '@udecode/plate-common';

const OpenDataDrawer: FC = () => {
  const codeEditor = useMemo(() => createMyPlateDataTabEditor({}), []);

  return (
    <DataDrawerWrapper>
      <Plate<DataTabValue>
        editor={codeEditor}
        initialValue={[
          {
            type: 'data-tab-children',
            id: 'bruh',
            children: [
              {
                type: 'structured_varname',
                id: 'dnsa',
                children: [{ text: 'varname' }],
              },
              {
                type: 'code_line_v2_code',
                id: 'dnsa',
                children: [{ text: '...' }],
              },
            ],
          },
        ]}
      >
        <PlateContent />
      </Plate>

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
