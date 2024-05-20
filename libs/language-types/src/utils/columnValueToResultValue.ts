import { map } from '@decipad/generator-utils';
import type { Result } from '@decipad/language-interfaces';
import { valueToResultValue } from './valueToResultValue';
import type { ColumnLikeValue } from '../Value/ColumnLike';

export const columnValueToResultValue =
  (column: ColumnLikeValue): Result.ResultColumn =>
  (start?: number, end?: number) =>
    map(column.values(start, end), valueToResultValue);
