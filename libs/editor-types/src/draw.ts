import { TExcalidrawProps } from '@udecode/plate-ui-excalidraw';
import { Mutable } from 'utility-types';
import type { BaseElement, EmptyText } from './value';
import type { ELEMENT_DRAW } from './element-kinds';

export type DrawElementDescendant = Partial<
  Mutable<Parameters<NonNullable<TExcalidrawProps['onChange']>>['0'][number]>
> & { children: [EmptyText] };

export type DrawElements = Array<DrawElementDescendant>;
export interface DrawElement extends BaseElement {
  type: typeof ELEMENT_DRAW;
  children: DrawElements;
}
