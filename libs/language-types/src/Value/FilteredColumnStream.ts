import { first } from '@decipad/generator-utils';
import type { ColumnLike as ColumnLikeBase } from '@decipad/column';
import { FilteredColumnStream as FilteredColumnStreamBase } from '@decipad/column';
import { isColumnLike, type ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';
import { getLabelIndex } from '../Dimension/getLabelIndex';
import { lowLevelGet } from './lowLevelGet';
import type { OneResult } from '../Result';
import { getDefined } from '@decipad/utils';

export class FilteredColumnStream
  extends FilteredColumnStreamBase<Value>
  implements ColumnLikeValue
{
  private sourceColumn2: ColumnLikeValue;

  constructor(column: ColumnLikeValue, map: ColumnLikeBase<boolean>) {
    super(column, map);
    this.sourceColumn2 = column;
  }

  async getData(): Promise<OneResult> {
    return columnValueToResultValue(this);
  }

  async lowLevelGet(...keys: number[]) {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async dimensions() {
    const contents = first(this.values());

    if (isColumnLike(contents)) {
      return [
        { dimensionLength: await this.rowCount() },
        ...(await contents.dimensions()),
      ];
    } else {
      return [{ dimensionLength: await this.rowCount() }];
    }
  }

  async indexToLabelIndex(filteredIndex: number) {
    const sourceIndex = getDefined(
      await this.getSourceIndex(filteredIndex),
      `Could not find an element at index ${filteredIndex}`
    );
    return getLabelIndex(this.sourceColumn2, sourceIndex);
  }

  static fromColumnValueAndMap(
    column: ColumnLikeValue,
    map: ColumnLikeBase<boolean>
  ): FilteredColumnStream {
    return new FilteredColumnStream(column, map);
  }
}
