import { MyEditor } from '@decipad/editor-types';
import {
  insertText,
  getEditorString,
  setSelection,
  getPointBefore,
} from '@udecode/plate';
import { BaseEditor, Range, Transforms, BasePoint, Editor } from 'slate';
import type { MenuItem } from './AutoCompleteMenu';

export const commitAutocompleteItem = (
  editor: MyEditor,
  at: Range,
  item: MenuItem
) => {
  const pointBefore = Range.start(at);
  const characterBefore = getCharacterBeforeCursor(editor, pointBefore);

  Transforms.select(editor as BaseEditor, at);
  Transforms.delete(editor as BaseEditor);

  let toInsert = '';

  if (needsSpaceAfter(characterBefore)) {
    toInsert += ' ';
  }

  toInsert += item.identifier;

  let moveCursorBack;
  if (item.kind !== 'function') {
    toInsert += ' ';
    moveCursorBack = false;
  } else {
    toInsert += '()';
    moveCursorBack = true;
  }

  insertText(editor, toInsert);

  // Move cursor to before the closing parenthesis
  if (editor.selection?.focus && moveCursorBack) {
    const pointToMoveTo = getPointBefore(editor, editor.selection.focus, {
      distance: 1,
      unit: 'character',
    });
    setSelection(editor, { anchor: pointToMoveTo, focus: pointToMoveTo });
  }
};

const needsSpaceAfter = (character: string) =>
  !['', ' ', '(', ')', '[', ']', '{', '}'].includes(character);

const getCharacterBeforeCursor = (editor: MyEditor, cursor: BasePoint) =>
  getEditorString(editor, {
    anchor: Editor.start(editor as BaseEditor, cursor.path),
    focus: { path: cursor.path, offset: cursor.offset },
  }).slice(-1);
