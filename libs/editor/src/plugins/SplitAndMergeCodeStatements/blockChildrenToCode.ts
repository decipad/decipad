import { Text as SlateText } from 'slate';
import { CodeLineElement, Text } from '../../utils/elements';

function codeFromCodeBlockChild(node: CodeLineElement | Text): string {
  if (SlateText.isText(node)) {
    return node.text;
  }
  return node.children.map(codeFromCodeBlockChild).join('');
}

export function blockChildrenToCode(
  children: (CodeLineElement | Text)[]
): string {
  return children.map(codeFromCodeBlockChild).join('\n');
}
