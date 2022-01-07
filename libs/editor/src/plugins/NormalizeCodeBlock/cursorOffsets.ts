import { Editor, Node, Path, Point } from 'slate';
import { CodeBlockElement } from '../../utils/elements';
import { cloneSelection, setSelection } from './utils';

function offsetFromPoint(
  codeBlock: CodeBlockElement,
  path: Path,
  point: Point
): number | null {
  if (Path.isDescendant(path, point.path)) {
    let offset = 0;
    for (const [text, textPath] of Node.texts(codeBlock)) {
      if (Path.isCommon(point.path, textPath)) {
        offset += point.offset;
        return offset;
      }
      offset += text.text.length;
    }
    return offset;
  }
  return null;
}

function pointFromOffset(
  codeBlock: CodeBlockElement,
  _offset: number
): Point | null {
  let offset = _offset;
  for (const [text, textPath] of Node.texts(codeBlock)) {
    offset -= text.text.length;
    if (offset <= 0) {
      return {
        path: textPath,
        offset: Math.abs(offset),
      };
    }
  }
  return null;
}

export function cursorOffsets(
  editor: Editor,
  codeBlock: CodeBlockElement,
  path: Path
): [number | null, number | null] {
  const sel = editor.selection;

  if (!sel) {
    return [null, null];
  }

  const anchorOffset = offsetFromPoint(codeBlock, path, sel.anchor);
  const focusOffset = offsetFromPoint(codeBlock, path, sel.focus);
  return [anchorOffset, focusOffset];
}

export function reinstateCursor(
  editor: Editor,
  codeBlock: CodeBlockElement,
  offsets: [number | null, number | null]
): void {
  const sel = cloneSelection(editor.selection);
  if (sel) {
    const [anchorOffset, focusOffset] = offsets;
    if (anchorOffset != null) {
      const point = pointFromOffset(codeBlock, anchorOffset);
      if (point) {
        sel.anchor = point;
      }
    }
    if (focusOffset != null) {
      const point = pointFromOffset(codeBlock, focusOffset);
      if (point) {
        sel.focus = point;
      }
    }
    setSelection(editor, sel);
  }
}
