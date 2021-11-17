import { FunctionComponent } from 'react';
import { Type, Value } from '@decipad/language';

type OnChangeCallback = (newValue: Value) => void;

export interface LiveDocReactComponentProps {
  value: Value;
  onChange: OnChangeCallback;
}

export type LiveDocReactComponent =
  FunctionComponent<LiveDocReactComponentProps>;

export interface LiveDocComponent {
  name: string;
  type: Type;
  component: LiveDocReactComponent;
}
