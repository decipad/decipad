import { FC } from 'react';
import { useTEditorState } from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { NotebookState as UINotebookState } from '@decipad/ui';

export const NotebookState: FC = () => {
  const editor = useTEditorState();
  const readOnly = useIsEditorReadOnly();

  const canUndo = !!editor.undoManager?.canUndo?.();
  const canRedo = !!editor.undoManager?.canRedo?.();

  const revertChanges = () => {
    while (editor.undoManager?.canUndo?.()) {
      editor.undo();
    }
  };

  return (
    <UINotebookState
      undo={editor.undo}
      redo={editor.redo}
      revertChanges={revertChanges}
      canUndo={canUndo}
      canRedo={canRedo}
      readOnly={readOnly}
    />
  );
};
