import {
  ElementKind,
  MyEditor,
  MyElement,
  MyText,
} from '@decipad/editor-types';
import { Predicate } from '@udecode/plate-common';

export type GroupedNodes = {
  [kind in ElementKind]?: (MyElement & { type: kind })[];
} & {
  text?: MyText[];
};

export type MultipleNodeProxy<N, P extends object, A extends object> = {
  nodes: N[];
  properties: MultipleNodeProxyProperties<P>;
  actions: A;
};

export type MultipleNodeProxyProperty<T> = 'varies' | { value: T };

export type MultipleNodeProxyProperties<P extends object> = {
  [K in keyof P]: MultipleNodeProxyProperty<P[K]>;
};

export type ProxyFactoryConfig<
  N extends MyElement,
  P extends MultipleNodeProxy<N, any, any>
> = {
  key: string;
  match: Predicate<N>;
  factory: (nodes: N[]) => P;
};

export interface ProxyFieldProps<T> {
  label: string;
  property: MultipleNodeProxyProperty<T>;
  onChange: (editor: MyEditor, value: T) => void;
}
