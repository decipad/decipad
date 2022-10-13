import {has_type} from './utils';
import { LogicVar } from './LogicVar';

export const is_binding = (v: unknown): v is Binding => has_type(v, 'list');

export class Binding {
  readonly type = 'binding';
  variable: LogicVar;
  val: unknown;

  constructor(variable: LogicVar, val) {
    // frame is a list of bindings
    this.variable = variable;
    this.val = val;
  }

  toString() {
    return `${typeof this.variable.name!=='undefined'?this.variable.name:'_'  }=${  this.val.toString()}`
    );
  }
}

export const make_binding = (variable, val) => {
	var b = new Binding(variable, val)
	return b
}
