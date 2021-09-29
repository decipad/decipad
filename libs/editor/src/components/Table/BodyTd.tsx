import { TdElement } from '@decipad/ui';
import {
  SPEditor,
  PlatePluginComponent,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';

import { ReactEditor } from 'slate-react';
import { useCallback } from 'react';

export const validateNumber = (editor: SPEditor, path: Path): void => {
  const cellTextPath = [...path, 0];
  const currentText = Editor.string(editor, path);

  if (isNaN(Number(currentText))) {
    Editor.withoutNormalizing(editor, () => {
      Transforms.removeNodes(editor, { at: cellTextPath });
      Transforms.insertNodes(editor, { text: '' }, { at: cellTextPath });
    });
  }
};

export const BodyTd: PlatePluginComponent = ({ element, ...props }) => {
  const editor = useStoreEditorState(useEventEditorId('focus'));
  if (!editor) {
    throw new Error('missing editor');
  }

  const onValidateNumber = useCallback(() => {
    validateNumber(editor, ReactEditor.findPath(editor, element));
  }, [editor, element]);

  return (
    <TdElement
      {...props}
      element={element}
      onValidateNumber={onValidateNumber}
    />
  );
};
