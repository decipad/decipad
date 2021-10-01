import { useEffect } from 'react';
import {
  PlatePluginComponent,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';
import { ReactEditor, useSelected } from 'slate-react';

import { TdElement } from '@decipad/ui';
import { getDefined } from '@decipad/utils';

export const validateNumber = (editor: Editor, cellPath: Path): void => {
  const cellTextPath = [...cellPath, 0];
  const currentText = Editor.string(editor, cellPath);

  if (Number.isNaN(Number(currentText))) {
    Editor.withoutNormalizing(editor, () => {
      Transforms.removeNodes(editor, { at: cellTextPath });
      Transforms.insertNodes(editor, { text: '' }, { at: cellTextPath });
    });
  }
};

export const BodyTd: PlatePluginComponent = ({ element, ...props }) => {
  const editor = getDefined(useStoreEditorState(useEventEditorId('focus')));

  const kind = element?.attributes?.cellType?.kind || 'string';
  const selected = useSelected();

  useEffect(() => {
    if (kind === 'number' && selected === false) {
      validateNumber(editor, ReactEditor.findPath(editor, element));
    }
  }, [editor, element, kind, selected]);

  return <TdElement element={element} {...props} />;
};
