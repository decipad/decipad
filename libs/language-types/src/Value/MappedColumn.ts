import { first } from '@decipad/generator-utils';
import { MappedColumn as MappedColumnBase } from '@decipad/column';
import { once } from '@decipad/utils';
import type { Value } from '@decipad/language-interfaces';
import { isColumnLike } from './ColumnLike';
import { Column } from './Column';
import { columnValueToResultValue } from '../utils/columnValueToResultValue';
import { getLabelIndex } from '../Dimension/getLabelIndex';
import { columnValueToValueGeneratorFunction } from './columnValueToValueGeneratorFunction';
import { lowLevelGet } from './lowLevelGet';

export class MappedColumn
  extends MappedColumnBase<Value.Value, Value.ColumnLikeValue>
  implements Value.ColumnLikeValue
{
  meta() {
    if (!(this instanceof MappedColumn)) {
      throw new Error('MappedColumn.meta called on non-MappedColumn');
    }
    const { labels } = this.source.meta();
    return {
      labels: labels?.then((labels) => this.map.map((index) => labels[index])),
    };
  }

  async getData() {
    return columnValueToResultValue(this);
  }

  async lowLevelGet(...keys: number[]) {
    return lowLevelGet(await this.atIndex(keys[0]), keys.slice(1));
  }

  async dimensions() {
    const contents = first(this.values());

    return [
      { dimensionLength: once(async () => this.rowCount()) },
      ...(isColumnLike(contents) ? await contents.dimensions() : []),
    ];
  }

  static fromColumnValueAndMap(
    column: Value.ColumnLikeValue,
    map: number[]
  ): MappedColumn {
    return new MappedColumn(
      Column.fromGenerator(
        columnValueToValueGeneratorFunction(column),
        column.meta.bind(this),
        `MappedColumn`
      ),
      map
    );
  }

  async indexToLabelIndex(mappedIndex: number) {
    return getLabelIndex(this.source, this.map[mappedIndex]);
  }
}
