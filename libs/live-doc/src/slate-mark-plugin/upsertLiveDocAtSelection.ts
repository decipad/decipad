import { insertNodes, isCollapsed, unwrapNodes } from '@udecode/plate-common';
import { getPlatePluginType, PlateEditor, TElement } from '@udecode/plate-core';
import { Editor, Transforms } from 'slate';
import { ELEMENT_DECILIVEDOC } from './defaults';
import { wrapLiveDocElement } from './wrapLiveDocElement';
import { ATTRIBUTE_DECILIVEDOC_VARNAME } from './defaults';

/**
 * Unwrap link at a location (default: selection).
 * Then, the focus of the location is set to selection focus.
 * Then, wrap the link at the location.
 */
export const upsertLiveDocAtSelection = (
  editor: PlateEditor,
  {
    varName,
    wrap,
  }: {
    varName: string;
    /**
     * If true, wrap the link at the location (default: selection) even if the selection is collapsed.
     */
    wrap?: boolean;
  }
) => {
  if (!editor.selection) return;

  const type = getPlatePluginType(editor, ELEMENT_DECILIVEDOC);

  if (!wrap && isCollapsed(editor.selection)) {
    return insertNodes<TElement>(editor, {
      type,
      [ATTRIBUTE_DECILIVEDOC_VARNAME]: varName,
      children: [{ text: `\$${varName}` }],
    });
  }

  // if our cursor is inside an existing link, but don't have the text selected, select it now
  if (wrap && isCollapsed(editor.selection)) {
    const linkLeaf = Editor.leaf(editor, editor.selection);
    const [, inlinePath] = linkLeaf;
    Transforms.select(editor, inlinePath);
  }

  unwrapNodes(editor, { at: editor.selection, match: { type } });

  wrapLiveDocElement(editor, { at: editor.selection, varName });

  Transforms.collapse(editor, { edge: 'end' });
};
