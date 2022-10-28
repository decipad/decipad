import { FC, useState, useEffect, useCallback } from 'react';
import { BehaviorSubject } from 'rxjs';
import { useTEditorState } from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { NotebookState as UINotebookState } from '@decipad/ui';
import { useIsOffline } from '@decipad/editor-utils';

interface NotebookStateProps {
  isSavedRemotely: BehaviorSubject<boolean>;
}

export const NotebookState: FC<NotebookStateProps> = ({ isSavedRemotely }) => {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sub = isSavedRemotely.subscribe((newSaved) => setSaved(newSaved));
    return () => sub.unsubscribe();
  }, [isSavedRemotely]);

  const editor = useTEditorState();
  const readOnly = useIsEditorReadOnly();

  const canUndo = !!editor.undoManager?.canUndo?.();
  const canRedo = !!editor.undoManager?.canRedo?.();

  const revertChanges = useCallback(() => {
    while (editor.undoManager?.canUndo?.()) {
      editor.undo();
    }
  }, [editor]);

  const { isOffline } = useIsOffline();

  return (
    <UINotebookState
      undo={editor.undo}
      redo={editor.redo}
      revertChanges={revertChanges}
      canUndo={canUndo}
      canRedo={canRedo}
      readOnly={readOnly}
      saved={saved}
      isOffline={isOffline}
    />
  );
};
