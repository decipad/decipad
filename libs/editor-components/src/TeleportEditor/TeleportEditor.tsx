import { MyEditor, MyElement, useTEditorRef } from '@decipad/editor-types';
import { focusAndSetSelection, useSelection } from '@decipad/editor-utils';
import {
  EditorTeleportContext,
  ShadowCalcPortal,
  ShadowCalcReference,
} from '@decipad/react-contexts';
import { findNodePath } from '@udecode/plate';
import React, {
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSelected } from 'slate-react';

type TeleportEditorProps = PropsWithChildren<{ editor: MyEditor }>;

export const TeleportEditor: React.FC<TeleportEditorProps> = ({
  children,
  editor,
}) => {
  const [portal, setPortal] = useState<ShadowCalcPortal>();
  const [editing, setEditing] = useState<ShadowCalcReference>();

  const focusNumber = useCallback(() => {
    const node = editing?.numberNode;
    const path = node ? findNodePath(editor, node) : null;

    if (path) {
      focusAndSetSelection(editor, path);
    }
  }, [editor, editing?.numberNode]);

  const closeEditor = useCallback(
    (codeLineId?: string, onClose?: () => void) =>
      setEditing((old) => {
        const anyCodeLine = codeLineId == null;
        const matchingCodeLine = old?.codeLineId === codeLineId;

        const shouldClose = anyCodeLine || matchingCodeLine;

        if (shouldClose) {
          onClose?.();
          return undefined;
        }

        return old;
      }),
    [setEditing]
  );

  const { useWatchTeleported } = useFocusControl(editing, closeEditor);

  const value = useMemo(
    () => ({
      portal,
      editing,
      setPortal,
      focusNumber,
      closeEditor,
      openEditor: setEditing,
      useWatchTeleported,
    }),
    [
      portal,
      editing,
      setPortal,
      setEditing,
      focusNumber,
      closeEditor,
      useWatchTeleported,
    ]
  );

  return (
    <EditorTeleportContext.Provider value={value}>
      <span onBlur={() => closeEditor()}>{children}</span>
    </EditorTeleportContext.Provider>
  );
};

enum FocusStatus {
  Focusing = 'focusing',
  Focused = 'focused',
  None = 'none',
}

const useFocusControl = (
  editing?: ShadowCalcReference,
  closeEditor?: (id: string) => void
) => {
  const [focusState, setFocusState] = useState<FocusStatus>(FocusStatus.None);

  const useWatchTeleported = (elementId: string, element: MyElement) => {
    const editor = useTEditorRef();
    const selection = useSelection();
    const selected = useSelected();

    const isTeleported = elementId === editing?.codeLineId;
    const shouldBeFocused =
      !selected && isTeleported && focusState === FocusStatus.None;

    const anchorRoot = selection?.anchor?.path[0];
    const focusRoot = selection?.focus?.path[0];
    const isInsideBlock = selected && isTeleported && anchorRoot === focusRoot;

    const shouldBeBlurred =
      !isInsideBlock &&
      focusState === FocusStatus.Focused &&
      elementId === editing?.codeLineId;

    useEffect(() => {
      if (!isTeleported) {
        setFocusState(FocusStatus.None);
      }
    }, [isTeleported]);

    useEffect(() => {
      if (!shouldBeFocused) return;

      const path = findNodePath(editor, element);

      if (path) {
        setFocusState(FocusStatus.Focusing);
        focusAndSetSelection(editor, path);
      }
    }, [shouldBeFocused, editor, element]);

    useEffect(() => {
      if (!isInsideBlock) return;

      setFocusState(FocusStatus.Focused);
    }, [isInsideBlock]);

    useEffect(() => {
      if (!shouldBeBlurred) return;

      setFocusState(FocusStatus.None);
      closeEditor?.(elementId);
    }, [elementId, shouldBeBlurred]);
  };

  return { focusState, useWatchTeleported };
};
