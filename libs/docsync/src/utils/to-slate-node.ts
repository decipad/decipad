import { Node } from 'slate';
import { Text as YText, Array as YArray } from 'yjs';
import { SyncElement } from '../types';

function getText(element: SyncElement): YText | undefined {
  return element.get('text');
}

function getChildren(element: SyncElement): YArray<SyncElement> | undefined {
  return element.get('children');
}

export function toSlateNode(element: SyncElement): Node {
  const text = getText(element);
  const children = getChildren(element);

  const node: Record<string, any> = {};
  if (text !== undefined) {
    node.text = text.toString();
  }
  if (children !== undefined) {
    node.children = children.map(toSlateNode);
  }

  Array.from(element.entries()).forEach(([key, value]) => {
    if (key !== 'children' && key !== 'text') {
      node[key] = value;
    }
  });

  return node as Node;
}
