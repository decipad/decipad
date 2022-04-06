import { getText } from '@udecode/plate';
import { Editor, Point } from 'slate';

export const findWordStart = (editor: Editor, at: Point): WordStart => {
  return findWordStartAcc(editor, at, '');
};

const findWordStartAcc = (
  editor: Editor,
  point: Point,
  word: string
): WordStart => {
  const prevPoint = Editor.before(editor, point, {
    distance: 1,
    unit: 'character',
  });
  if (!prevPoint) {
    return { word, start: point };
  }

  const char = getText(editor, { anchor: point, focus: prevPoint });
  if (!/[a-z]/i.test(char)) {
    return { word, start: point };
  }

  return findWordStartAcc(editor, prevPoint, char + word);
};

type WordStart = {
  word: string;
  start: Point;
};
