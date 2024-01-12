import { logic } from '..';
import type { Value } from './Value';

export class LogicValue implements Value {
  value: logic.Package;

  constructor(value: logic.Package) {
    this.value = value;
  }

  static fromPackage(value: logic.Package): LogicValue {
    return new LogicValue(value);
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
