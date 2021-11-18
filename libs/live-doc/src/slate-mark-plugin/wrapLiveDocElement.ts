import { wrapNodes } from '@udecode/plate-common';
import { getPlatePluginType, PlateEditor } from '@udecode/plate-core';
import { Location } from 'slate';
import { ELEMENT_DECILIVEDOC, ATTRIBUTE_DECILIVEDOC_VARNAME } from './defaults';

/**
 * Wrap selected nodes with a link and collapse at the end.
 */
export const wrapLiveDocElement = (
  editor: PlateEditor,
  { at, varName }: { varName: string; at?: Location }
) => {
  wrapNodes(
    editor,
    {
      type: getPlatePluginType(editor, ELEMENT_DECILIVEDOC),
      [ATTRIBUTE_DECILIVEDOC_VARNAME]: varName,
      children: [],
    },
    { at, split: true }
  );
};
