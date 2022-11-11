import {
  TExcalidrawProps,
  ELEMENT_EXCALIDRAW,
  TExcalidrawElement,
} from '@udecode/plate-ui-excalidraw';
import { BaseElement, EmptyText } from './value';

export type ExcalidrawElements = Parameters<
  NonNullable<TExcalidrawProps['onChange']>
>['0'];
export type ExcalidrawState = Parameters<
  NonNullable<TExcalidrawProps['onChange']>
>['1'];
export type ExcalidrawData = {
  elements: ExcalidrawElements;
  state: ExcalidrawState;
} | null;

export interface DrawElement extends TExcalidrawElement, BaseElement {
  type: typeof ELEMENT_EXCALIDRAW;
  children: [EmptyText];
  data?: ExcalidrawData;
}
