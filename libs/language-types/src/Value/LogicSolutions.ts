// eslint-disable-next-line no-restricted-imports
import type { Result } from '..';
import type { Value } from './Value';

export class LogicSolutionsValue implements Value {
  value: Result.ResultSolutions;

  constructor(value: Result.ResultSolutions) {
    this.value = value;
  }

  static fromResult(value: Result.ResultSolutions): LogicSolutionsValue {
    return new LogicSolutionsValue(value);
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
