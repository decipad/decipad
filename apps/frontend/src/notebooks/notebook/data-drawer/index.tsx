import { FC } from 'react';
import { useNotebookRouterId } from '../hooks';
import { useNotebookState } from '@decipad/notebook-state';
import { EditorController } from '@decipad/notebook-tabs';
import {
  CreateVariableDataDrawer,
  EditVariableDataDrawer,
} from './data-drawer';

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
    !(editor instanceof EditorController)
  ) {
    return null;
  }

  switch (isAddingOrEditingVariable) {
    case 'create':
      return (
        <CreateVariableDataDrawer
          computer={computer}
          controller={editor}
          mode={isAddingOrEditingVariable}
          onClose={closeDataDrawer}
        />
      );
    case 'edit':
      return (
        <EditVariableDataDrawer
          computer={computer}
          controller={editor}
          mode={isAddingOrEditingVariable}
          editingId={editingId!}
          onClose={closeDataDrawer}
        />
      );
  }
};
