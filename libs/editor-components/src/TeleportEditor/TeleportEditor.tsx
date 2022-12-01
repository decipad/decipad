import { MyEditor } from '@decipad/editor-types';
import { focusAndSetSelection } from '@decipad/editor-utils';
import {
  EditorTeleportContext,
  ShadowCalcPortal,
  ShadowCalcReference,
} from '@decipad/react-contexts';
import { findNodePath } from '@udecode/plate';
import React, {
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from 'react';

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
    (codeLineId?: string) =>
      setEditing((old) => {
        const anyCodeLine = codeLineId == null;
        const matchingCodeLine = old?.codeLineId === codeLineId;

        const shouldClose = anyCodeLine || matchingCodeLine;

        if (shouldClose) {
          focusNumber();
          return undefined;
        }

        return old;
      }),
    [focusNumber, setEditing]
  );

  const value = useMemo(
    () => ({
      portal,
      editing,
      setPortal,
      closeEditor,
      openEditor: setEditing,
    }),
    [portal, editing, setPortal, setEditing, closeEditor]
  );

  return (
    <EditorTeleportContext.Provider value={value}>
      {children}
    </EditorTeleportContext.Provider>
  );
};
