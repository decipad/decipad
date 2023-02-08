import { MyEditor } from '@decipad/editor-types';
import { insertText, getEditorString, setSelection } from '@udecode/plate';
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

  let moveCursorBy;
  if (item.kind !== 'function') {
    toInsert += ' ';
    moveCursorBy = toInsert.length;
  } else {
    toInsert += '()';
    moveCursorBy = toInsert.length - 1;
  }

  insertText(editor, toInsert);

  // Move cursor to the end of the inserted text (or before the closing parenthesis)
  const pointToMoveTo = {
    ...pointBefore,
    offset: pointBefore.offset + moveCursorBy,
  };
  setSelection(editor, {
    anchor: pointToMoveTo,
    focus: pointToMoveTo,
  });
};

const needsSpaceAfter = (character: string) =>
  !['', ' ', '(', ')', '[', ']', '{', '}'].includes(character);

const getCharacterBeforeCursor = (editor: MyEditor, cursor: BasePoint) =>
  getEditorString(editor, {
    anchor: Editor.start(editor as BaseEditor, cursor.path),
    focus: { path: cursor.path, offset: cursor.offset },
  }).slice(-1);
