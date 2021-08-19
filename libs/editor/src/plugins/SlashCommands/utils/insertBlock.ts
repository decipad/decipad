import {
  autoformatBlock,
  ELEMENT_CODE_BLOCK,
  ELEMENT_DEFAULT,
  getPlatePluginType,
  insertEmptyCodeBlock,
  PlatePluginKey,
  SPEditor,
  TEditor,
  unwrapList,
} from '@udecode/plate';
import { Location } from 'slate';

export const insertBlock = (
  editor: SPEditor,
  at: Location,
  { pluginKey = ELEMENT_CODE_BLOCK }: PlatePluginKey
): void => {
  if (pluginKey === ELEMENT_CODE_BLOCK) {
    autoformatBlock(editor, pluginKey, at, {
      format: (editorToFormat: TEditor) => {
        if (pluginKey === ELEMENT_CODE_BLOCK) {
          insertEmptyCodeBlock(editorToFormat as SPEditor, {
            defaultType: getPlatePluginType(
              editorToFormat as SPEditor,
              ELEMENT_DEFAULT
            ),
            insertNodesOptions: { select: true },
          });
        }
      },
      preFormat: (editorToFormat: TEditor) =>
        unwrapList(editorToFormat as SPEditor),
    });
  } else {
    autoformatBlock(editor, pluginKey, at, {
      preFormat: (editorToFormat: TEditor) =>
        unwrapList(editorToFormat as SPEditor),
    });
  }
};
