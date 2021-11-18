import { getAbove, isCollapsed, unwrapNodes } from '@udecode/plate-common';
import { getPlatePluginType, PlateEditor } from '@udecode/plate-core';
import { ELEMENT_DECILIVEDOC } from './defaults';
import { upsertLiveDocAtSelection } from './upsertLiveDocAtSelection';
import { WithLiveDocOptions } from './interface';

export const getAndUpsertLiveDocMark = async <T = {}>(
  editor: PlateEditor<T>,
  getVarName?: WithLiveDocOptions['getVarName']
) => {
  const type = getPlatePluginType(editor, ELEMENT_DECILIVEDOC);
  let prevVarName = '';

  const linkNode = getAbove(editor, {
    match: { type },
  });
  if (linkNode) {
    prevVarName = linkNode[0]['data-deci-live-doc-var-name'] as string;
  }

  let varName;
  if (getVarName) {
    varName = await getVarName(prevVarName);
  } else {
    varName = window.prompt(`Enter name of the variable:`, prevVarName);
  }

  if (!varName) {
    linkNode &&
      editor.selection &&
      unwrapNodes(editor, {
        at: editor.selection,
        match: { type: getPlatePluginType(editor, ELEMENT_DECILIVEDOC) },
      });

    return;
  }

  // If our cursor is in middle of a link, then we don't want to insert it inline
  const shouldWrap: boolean =
    linkNode !== undefined && isCollapsed(editor.selection);
  upsertLiveDocAtSelection(editor, { varName, wrap: shouldWrap });
};
