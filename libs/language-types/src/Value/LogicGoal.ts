// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import type { Result } from '..';
import type { Value } from './Value';

export class LogicGoalValue implements Value {
  value: Result.ResultLogic;

  constructor(value: Result.ResultLogic) {
    this.value = value;
  }

  static fromResult(value: Result.ResultLogic): LogicGoalValue {
    return new LogicGoalValue(value);
  }

  static fromGoal(value: logic.Goal): LogicGoalValue {
    return new LogicGoalValue({
      type: 'goal',
      value,
    });
  }

  async getData() {
    return Promise.resolve(this.value);
  }
}
