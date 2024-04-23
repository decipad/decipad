import { first } from '@decipad/generator-utils';
import { FMappedColumn as FMappedColumnBase } from '@decipad/column';
import { isColumnLike, type ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import { Column } from './Column';
import type { OneResult } from '../Result';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';
import { getLabelIndex } from '../Dimension/getLabelIndex';
import { columnValueToValueGeneratorFunction } from './columnValueToValueGeneratorFunction';
import { lowLevelGet } from './lowLevelGet';

type FMapFunction = (value: Value) => Promise<Value>;

export class FMappedColumn
  extends FMappedColumnBase<Value>
  implements ColumnLikeValue
{
  private sourceColumn: ColumnLikeValue;

  constructor(source: ColumnLikeValue, map: FMapFunction) {
    super(source, map);
    this.sourceColumn = source;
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

  static fromColumnValueAndMap(
    column: ColumnLikeValue,
    map: FMapFunction
  ): FMappedColumn {
    return new FMappedColumn(
      Column.fromGenerator(columnValueToValueGeneratorFunction(column)),
      map
    );
  }

  async indexToLabelIndex(mappedIndex: number) {
    return getLabelIndex(this.sourceColumn, mappedIndex);
  }
}
