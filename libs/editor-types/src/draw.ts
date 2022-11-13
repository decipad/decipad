import type { Array as YArray, Map as YMap } from 'yjs';

import {
  TExcalidrawProps,
  ELEMENT_EXCALIDRAW,
} from '@udecode/plate-ui-excalidraw';
import { Mutable } from 'utility-types';
import { BaseElement, EmptyText } from './value';

export type DrawElements = Mutable<
  Parameters<NonNullable<TExcalidrawProps['onChange']>>['0']
>;
export type ConcurrentDrawElement = YMap<DrawElements[number]>;
export type ConcurrentDrawElements = YArray<ConcurrentDrawElement>;

export interface DrawElement extends BaseElement {
  type: typeof ELEMENT_EXCALIDRAW;
  children: [EmptyText];
  elements: ConcurrentDrawElements;
  readonly keepSync: ['elements'];
}
