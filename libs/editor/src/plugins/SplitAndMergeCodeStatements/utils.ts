import {
  Path,
  Text as SlateText,
  Node,
  Selection,
  Editor,
  Transforms,
} from 'slate';
import { CodeLineElement, Text } from '../../utils/elements';

function getTextText(node: Text): string {
  return node.text;
}

export function getCodeLineText(child: CodeLineElement | Text): string {
  if (SlateText.isText(child)) {
    return getTextText(child);
  }
  return child.children.map(getTextText).join('\n');
}

export function incrementLastElementOfPath(path: Path): Path {
  return [...path.slice(0, path.length - 1), path[path.length - 1] + 1];
}

export function clonePath(path: Path): Path {
  return Array.from(path);
}

export function cloneSelection(sel: Selection): Selection {
  if (!sel) {
    return sel;
  }
  return {
    anchor: {
      path: clonePath(sel.anchor.path),
      offset: sel.anchor.offset,
    },
    focus: {
      path: clonePath(sel.focus.path),
      offset: sel.focus.offset,
    },
  };
}

export function setSelection(editor: Editor, sel: Selection): void {
  if (sel && Node.has(editor, sel.anchor.path)) {
    Transforms.setSelection(editor, sel);
  }
}
