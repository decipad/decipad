/* eslint-disable @typescript-eslint/no-this-alias */
import { Binding } from './Binding';
import { List } from './List';
import { LogicList } from './LogicList';
import { LogicVar, is_lvar } from './LogicVar';

export class Frame extends List<Binding> {
  walk(variable: LogicVar | LogicList): Binding['val'] | LogicList | undefined {
    if (is_lvar(variable)) {
      return super.walk<Binding>((binding: Binding) =>
        binding.variable === variable ? binding.val : undefined
      );
    }
    return variable;
  }
}
