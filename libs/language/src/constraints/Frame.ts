/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
import { Binding } from './Binding';
import { List } from './List';
import { is_lvar, LogicVar } from './LogicVar';

export class Frame extends List<Binding> {
  walk<T>(variable: LogicVar | T): LogicVar | T {
    let frame: Frame = this;
    const frame0 = frame;
    if (is_lvar(variable)) {
      while (!frame.is_empty()) {
        const binding = frame.first;
        if (binding.variable === variable) {
          return frame0.walk<T>(binding.val);
        }
        frame = getDefined(frame.rest);
      }
      return variable;
    } else return variable;
  }
}
