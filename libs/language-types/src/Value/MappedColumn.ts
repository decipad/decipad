import { first } from '@decipad/generator-utils';
import { MappedColumn as MappedColumnBase } from '@decipad/column';
import { isColumnLike, type ColumnLikeValue } from './ColumnLike';
import type { Value } from './Value';
import { Column } from './Column';
import type { OneResult } from '../Result';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';

export class MappedColumn
  extends MappedColumnBase<Value>
  implements ColumnLikeValue
{
  private sourceColumn: ColumnLikeValue;

  constructor(source: ColumnLikeValue, map: number[]) {
    super(source, map);
    this.sourceColumn = source;
  }
  values(
    // eslint-disable-next-line unused-imports/no-unused-vars
    start?: number | undefined,
    // eslint-disable-next-line unused-imports/no-unused-vars
    end?: number | undefined
  ): AsyncGenerator<Value, unknown, unknown> {
    throw new Error('Method not implemented.');
  }
  // eslint-disable-next-line unused-imports/no-unused-vars
  async atIndex(i: number): Promise<Value | undefined> {
    throw new Error('Method not implemented.');
  }
  rowCount(): number | Promise<number> {
    throw new Error('Method not implemented.');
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
    map: number[]
  ): MappedColumn {
    return new MappedColumn(
      Column.fromGenerator(columnValueToValueGeneratorFunction(column)),
      map
    );
  }

  async indexToLabelIndex(mappedIndex: number) {
    return getLabelIndex(this.sourceColumn, this.map[mappedIndex]);
  }
}
