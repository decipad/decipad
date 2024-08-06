import { FC } from 'react';
import { useNotebookRouterId } from '../hooks';
import { useNotebookState } from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import {
  CreateVariableDataDrawer,
  DataDrawerComponent,
  EditVariableDataDrawer,
} from './data-drawer';
import { isFlagEnabled } from '@decipad/feature-flags';

export const DataDrawer: FC = () => {
  const notebookId = useNotebookRouterId();
  const [
    isAddingOrEditingVariable,
    editingId,
    closeDataDrawer,
    computer,
    editor,
  ] = useNotebookState(
    notebookId,
    (state) =>
      [
        state.isAddingOrEditingVariable,
        state.editingVariableId,
        state.closeDataDrawer,
        state.computer,
        state.editor,
      ] as const
  );

  if (
    isAddingOrEditingVariable == null ||
    computer == null ||
    editor == null ||
    !(editor instanceof EditorController) ||
    !isFlagEnabled('DATA_DRAWER')
  ) {
    return null;
  }

  return (
    <DataDrawerComponent
      computer={computer}
      controller={editor}
      onClose={closeDataDrawer}
      title={isAddingOrEditingVariable === 'create' ? "Add Data" : "Edit Data"}
    >
      {isAddingOrEditingVariable === 'create' ? (
        <CreateVariableDataDrawer />
      ) : (
        <EditVariableDataDrawer editingId={editingId!} />
      )}
    </DataDrawerComponent>
  );
};
