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
import { Button, p13Bold, p14Bold } from '@decipad/ui';
import { Plate, PlateContent, nanoid } from '@udecode/plate-common';
import { ELEMENT_CODE_LINE_V2 } from '@decipad/editor-types';
import { useNotebookState } from '@decipad/notebook-state';
import { useNotebookRouterId } from '../hooks';

export const DataDrawerComponent: FC<{
  computer: Computer;
  controller: EditorController;
  children: ReactNode;
  onClose: () => void;
  title: string;
}> = ({ computer, controller, children, onClose, title }) => {
  return (
    <DataDrawerContext.Provider value={{ computer, controller }}>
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
  const { block, codeEditor } = useEditingDataDrawer(editingId);

  if (block == null) {
    return <div>Loading...</div>;
  }

  const [varName, code] = block.children;

  return (
    <Plate<DataDrawerEditorValue>
      editor={codeEditor}
      initialValue={[
        {
          type: ELEMENT_CODE_LINE_V2,
          id: nanoid(),
          children: [varName, code],
        },
      ]}
    >
      <PlateContent />
    </Plate>
  );
};

export const CreateVariableDataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();

  const setEditingVariable = useNotebookState(
    notebookId,
    (state) => state.setEditingVariable
  );

  const { codeEditor, setError, error, onSubmit } =
    useCreatingDataDrawer(setEditingVariable);

  return (
    <>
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
        {error && <p css={p13Bold}>This variable already exists.</p>}
        <div>
          <Button type="primary" onClick={onSubmit}>
            Create Variable
          </Button>
        </div>
      </footer>
    </>
  );
};
