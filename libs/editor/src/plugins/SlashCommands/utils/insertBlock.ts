import {
  ELEMENT_CODE_BLOCK,
  ELEMENT_TABLE,
  PlatePluginKey,
  setNodes,
  SPEditor,
  TEditor,
  TElement,
  unwrapList,
} from '@udecode/plate';
import { Editor, Location, Transforms } from 'slate';
import { formatCodeBlock } from './formatCodeBlock';
import { formatTable } from './formatTable';

export const insertBlock = (
  editor: SPEditor,
  at: Location,
  { pluginKey = ELEMENT_CODE_BLOCK }: PlatePluginKey
): void => {
  const preFormat = (editorToFormat: TEditor) =>
    unwrapList(editorToFormat as SPEditor);

  Transforms.delete(editor, { at });
  preFormat(editor);

  if (pluginKey === ELEMENT_CODE_BLOCK) {
    formatCodeBlock(editor);
  } else if (pluginKey === ELEMENT_TABLE) {
    formatTable(editor, at);
  } else {
    setNodes<TElement>(
      editor,
      { type: pluginKey },
      { match: (n) => Editor.isBlock(editor, n) }
    );
  }
};
