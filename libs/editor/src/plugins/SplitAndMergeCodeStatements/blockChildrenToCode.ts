import { Descendant, Element, Text } from 'slate';

function codeFromCodeBlockChild(child: Descendant): string {
  if (Text.isText(child)) {
    return child.text;
  }
  if (Element.isElement(child)) {
    return child.children.map(codeFromCodeBlockChild).join('');
  }
  throw new Error(`not sure what to do with node${child}`);
}

export function blockChildrenToCode(children: Descendant[]): string {
  return children.map(codeFromCodeBlockChild).join('\n');
}
