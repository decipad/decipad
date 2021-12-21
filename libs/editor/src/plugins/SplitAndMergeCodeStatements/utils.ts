import { Path, Element, Text, Node, Selection } from 'slate';

function getTextText(node: Node): string {
  if (!Text.isText(node)) {
    return getCodeLineText(node);
  }
  return node.text;
}

export function getCodeLineText(child: Element): string {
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
