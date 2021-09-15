import { Text as YText } from 'yjs';

export function toSync(node) {
  if (!node) {
    return node;
  }

  if (Array.isArray(node)) {
    return node.map(toSync);
  }

  if (Object.prototype.hasOwnProperty.call(node, 'text')) {
    return {
      ...node,
      text: new YText(node.text),
    };
  }
  if (node.children) {
    return {
      ...node,
      children: node.children.map(toSync),
    };
  }

  return node;
}
