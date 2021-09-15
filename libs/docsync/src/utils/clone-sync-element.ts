import { Map as YMap, Text as YText, Array as YArray } from 'yjs';
import { SyncElement } from '../types';
import { getText } from './get-text';
import { getChildren } from './get-children';

export function cloneSyncElement(element: SyncElement): SyncElement {
  const text = getText(element);
  const children = getChildren(element);

  const clone = new YMap();

  if (text !== undefined) {
    const textElement = new YText(text.toString());
    clone.set('text', textElement);
  }

  if (children !== undefined) {
    const childElements = children.map(cloneSyncElement);
    const childContainer = new YArray();
    childContainer.insert(0, childElements);
    clone.set('children', childContainer);
  }

  Array.from(element.entries()).forEach(([key, value]) => {
    if (key !== 'children' && key !== 'text') {
      clone.set(key, value);
    }
  });

  return clone;
}
