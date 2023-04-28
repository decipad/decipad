import { getDefined } from '@decipad/utils';
import { ResultGenerator } from '../interpreter/interpreter-types';
import { SerializedTypes } from '../type';
import { Validate } from './types';

const isTesting = !!process.env.JEST_WORKER_ID;

export const validateColumnResult = (
  type: SerializedTypes.Column | SerializedTypes.MaterializedColumn,
  value: ResultGenerator | null | undefined,
  getTrue: (v: boolean, message: string) => void,
  validate: Validate
): ResultGenerator => {
  if (Array.isArray(value)) {
    if (type.kind === 'column' && !isTesting) {
      console.warn('Warning: detected a column that is materialized');
    }
    value.forEach((cell) => validate(type.cellType, cell));
    return value;
  }

  getTrue(
    typeof value === 'function',
    `column value is not a function: ${value}`
  );
  if (type.kind === 'materialized-column' && !isTesting) {
    console.warn(
      'Warning: detected a materialized column that is not materialized'
    );
  }
  const { cellType } = type;
  return async function* validateColumnResult(start?: number, end?: number) {
    for await (const v of getDefined(value)(start, end)) {
      validate(cellType, v);
      yield v;
    }
  };
};
