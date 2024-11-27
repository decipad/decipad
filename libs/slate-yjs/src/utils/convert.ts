/* eslint-disable no-use-before-define */
import type {
  BlockElement,
  MyElement,
  MyNode,
  PlainText,
  MyValue,
} from '@decipad/editor-types';
import type { Path } from 'slate';
import * as Y from 'yjs';
import type {
  EElement,
  TDescendant,
  TElement,
  Value,
} from '@udecode/plate-common';
import { isElement, isText } from '@udecode/plate-common';
import { supportBigIntToJSON } from '@decipad/utils';
import type { SharedType } from '../model';
import { SyncElement } from '../model';

supportBigIntToJSON();

/**
 * Converts a sync element to a slate node
 *
 * @param element
 */
export function toSlateNode(element: SyncElement): MyNode {
  const text = SyncElement.getText(element);
  const children = SyncElement.getChildren(element);

  const node: Partial<MyElement | MyNode> = {};
  if (text !== undefined) {
    (node as PlainText).text = text.toString();
  }
  if (children !== undefined) {
    (node as BlockElement).children = children.map(
      toSlateNode
    ) as BlockElement['children'];
  }

  const entries = element.entries();

  Array.from(entries).forEach(([key, value]) => {
    if (key !== 'children' && key !== 'text') {
      (node as Record<string, unknown>)[key] = value;
    }
  });

  return node as MyNode;
}

/**
 * Converts a SharedType to a Slate doc
 * @param doc
 */
export function toSlateDoc(doc: SharedType): MyValue {
  return doc.map(toSlateNode) as MyValue;
}

const MAX_DEPTH_SEPARATION = 1;

/**
 * Converts a slate node to a sync element
 *
 * @param node
 */
export const toSyncElement = (
  node: TElement | TDescendant,
  _element?: Y.Map<unknown>,
  depth = 0
): SyncElement => {
  if (!_element && depth <= MAX_DEPTH_SEPARATION) {
    throw new Error(`Element not provided at depth ${depth}`);
  }
  const element = _element ?? new Y.Map();
  if (isElement(node)) {
    if (depth > MAX_DEPTH_SEPARATION) {
      const childElements = node.children.map((child) =>
        toSyncElement(child, undefined, depth + 1)
      );
      const childContainer = new Y.Array();
      childContainer.insert(0, childElements);
      element.set('children', childContainer);
    } else {
      const childContainer = new Y.Array();
      element.set('children', childContainer);
      toSharedType(childContainer as SharedType, node.children, depth + 1);
    }
  }

  if (isText(node)) {
    const textElement = new Y.Text(node.text);
    element.set('text', textElement);
  }

  Object.entries(node).forEach(([key, value]) => {
    if (key !== 'children' && key !== 'text') {
      element.set(key, value);
    }
  });

  return element;
};

/**
 * Converts all elements int a Slate doc to SyncElements and adds them
 * to the SharedType
 *
 * @param sharedType
 * @param doc
 */
export const toSharedType = <V extends Value = MyValue>(
  sharedType: SharedType,
  doc: EElement<V>[],
  depth = 0
): void => {
  const syncElements = doc.map(() => new Y.Map());
  sharedType.insert(0, syncElements);
  doc.map((node, i) => toSyncElement(node, syncElements[i], depth + 1));
};

/**
 * Converts a SharedType path the a slate path
 *
 * @param path
 */
export function toSlatePath(path: (string | number)[]): Path {
  return path.filter((node) => typeof node === 'number') as Path;
}
