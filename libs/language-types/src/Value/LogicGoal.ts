import { logic } from '..';
import type { Value } from './Value';

export class LogicGoal implements Value {
  value: logic.Goal;

  constructor(value: logic.Goal) {
    this.value = value;
  }

  static fromGoal(value: logic.Goal): LogicGoal {
    return new LogicGoal(value);
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
