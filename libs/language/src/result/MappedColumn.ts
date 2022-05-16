/* eslint-disable no-underscore-dangle */
import { CompareValues } from '../interpreter';
import { ColumnLike } from './Column';

export class MappedColumn implements ColumnLike {
  private map: number[];
  source: ColumnLike;

  constructor(col: ColumnLike, map: number[]) {
    this.source = col;
    this.map = map;
  }
  getData(): CompareValues.Comparable[] {
    throw new Error('Method not implemented.');
  }

  get values(): CompareValues.Comparable[] {
    const { values } = this.source;
    return this.map.map((index) => values[index]);
  }

  static fromColumnAndMap(column: ColumnLike, map: number[]): MappedColumn {
    return new MappedColumn(column, map);
  }

  get rowCount() {
    return Math.min(this.map.length, this.source.rowCount);
  }

  atIndex(index: number) {
    return this.source.atIndex(this.map[index]);
  }
}
