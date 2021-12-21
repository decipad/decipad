import { Path, Element, Text, Node } from 'slate';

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
