import { constraints } from '..';
import type { Value } from './Value';

export class LogicValue implements Value {
  value: constraints.Package;

  constructor(value: constraints.Package) {
    this.value = value;
  }

  static fromPackage(value: constraints.Package): LogicValue {
    return new LogicValue(value);
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
