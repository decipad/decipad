import type { LogicVar } from './LogicVar';
import type { Val } from './types';

export interface Binding {
  readonly type: 'binding';
  readonly variable: LogicVar;
  readonly val: Val | undefined;
}
