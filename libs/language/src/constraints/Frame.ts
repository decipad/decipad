/* eslint-disable @typescript-eslint/no-this-alias */
import { Binding } from './Binding';
import { List } from './List';
import { LogicVar } from './LogicVar';

export class Frame extends List<Binding> {
  walk(variable: LogicVar): Binding['val'] | undefined {
    return super.walk<Binding>((binding: Binding) =>
      binding.variable === variable ? binding.val : undefined
    );
  }
}
