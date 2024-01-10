import { constraints } from '..';
import type { Value } from './Value';

export class DomainValue implements Value {
  value: constraints.Domain;

  constructor(value: constraints.Domain) {
    this.value = value;
  }

  static fromDomain(value: constraints.Domain): DomainValue {
    return new DomainValue(value);
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
