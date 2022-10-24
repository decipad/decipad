import { FC } from 'react';
import { useTEditorState } from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { NotebookState as UINotebookState } from '@decipad/ui';

export const NotebookState: FC = () => {
  const editor = useTEditorState();
  const readOnly = useIsEditorReadOnly();

  const canUndo = !!editor.undoManager?.canUndo?.();
  const canRedo = !!editor.undoManager?.canRedo?.();

  return (
    <UINotebookState
      undo={editor.undo}
      redo={editor.redo}
      canUndo={canUndo}
      canRedo={canRedo}
      readOnly={readOnly}
    />
  );
};
