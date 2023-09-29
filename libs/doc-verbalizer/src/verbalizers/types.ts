import { AnyElement, MyNode } from '@decipad/editor-types';

export type LeafVerbalizer = (element: MyNode) => string;

export type Verbalizer = (
  element: AnyElement,
  verbalize: LeafVerbalizer
) => string;
