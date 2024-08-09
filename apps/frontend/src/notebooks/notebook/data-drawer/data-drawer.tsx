import { Computer } from '@decipad/computer-interfaces';
import { EditorController } from '@decipad/notebook-tabs';
import { FC, ReactNode } from 'react';
import {
  CREATING_VARIABLE_INITIAL_VALUE,
  useCreatingDataDrawer,
  useEditingDataDrawer,
} from './editor';
import { DataDrawerContext, DataDrawerEditorValue } from './types';
import { DataDrawerCloseButton, DataDrawerWrapper } from './styles';
import { Close } from 'libs/ui/src/icons';
import { p13Bold, p14Bold } from '@decipad/ui';
import { Plate, PlateContent } from '@udecode/plate-common';
import { useNotebookWithIdState } from '@decipad/notebook-state';

export const DataDrawerComponent: FC<{
  computer: Computer;
  controller: EditorController;
  children: ReactNode;
  onClose: () => void;
  title: string;
  isEditing: boolean;
}> = ({ computer, controller, children, onClose, title, isEditing }) => {
  return (
    <DataDrawerContext.Provider value={{ computer, controller, isEditing }}>
      <DataDrawerWrapper>
        <div>
          <p css={p14Bold}>{title}</p>
          <DataDrawerCloseButton onClick={onClose}>
            <Close />
          </DataDrawerCloseButton>
        </div>
        {children}
      </DataDrawerWrapper>
    </DataDrawerContext.Provider>
  );
};

type EditVariableDataDrawerProps = {
  editingId: string;
};

export const EditVariableDataDrawer: FC<EditVariableDataDrawerProps> = ({
  editingId,
}) => {
  const { block, codeEditor, ref } = useEditingDataDrawer(editingId);

  if (block == null) {
    return <div>Loading...</div>;
  }

  return (
    <div ref={ref}>
      <Plate<DataDrawerEditorValue> editor={codeEditor}>
        <PlateContent />
      </Plate>
    </div>
  );
};

const CreateVariableError: FC<{
  error: ReturnType<typeof useCreatingDataDrawer>['error'];
}> = ({ error }) => {
  switch (error) {
    case 'var-exists':
      return <p css={p13Bold}>This variable already exists.</p>;
    case 'empty-name':
      return <p css={p13Bold}>The variable must have a name.</p>;
    default:
      return null;
  }
};

export const CreateVariableDataDrawer: FC = () => {
  const setEditingVariable = useNotebookWithIdState(
    (state) => state.setEditingVariable
  );

  const { codeEditor, setError, error, ref } =
    useCreatingDataDrawer(setEditingVariable);

  return (
    <div ref={ref}>
      <Plate<DataDrawerEditorValue>
        editor={codeEditor}
        onSelectionChange={() => {
          if (error == null) {
            return;
          }

          setError(undefined);
        }}
        initialValue={CREATING_VARIABLE_INITIAL_VALUE}
      >
        <PlateContent />
      </Plate>
      <footer>
        <CreateVariableError error={error} />
      </footer>
    </div>
  );
};
