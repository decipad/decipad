import { Text as SlateText } from 'slate';
import { Node } from '../../utils/elements';

function codeFromCodeBlockChild(node: Node): string {
  if (SlateText.isText(node)) {
    return node.text;
  }
  return node.children.map(codeFromCodeBlockChild).join('');
}

export function blockChildrenToCode(children: Node[]): string {
  return children.map(codeFromCodeBlockChild).join('\n');
}
