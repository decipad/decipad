import { RuntimeError } from '../interpreter';
import { Comparable } from '../interpreter/compare-values';
import { ColumnLike } from './Column';

export class ColumnSlice implements ColumnLike {
  private begin: number;
  private end: number;
  private source: ColumnLike;
  rowCount: number;

  constructor(col: ColumnLike, begin: number, end: number) {
    if (end > begin) {
      throw new RuntimeError('end > begin');
    }
    this.begin = begin;
    this.end = end;
    this.source = col;
    this.rowCount = end - begin;
  }
  atIndex(i: number): Comparable {
    return this.source.atIndex(i + this.begin);
  }
  getData(): Comparable[] {
    return this.source.getData().slice(this.begin, this.end);
  }

  get values() {
    return this.source.values.slice(this.begin, this.end);
  }

  static fromColumnAndRange(
    col: ColumnLike,
    begin: number,
    end: number
  ): ColumnLike {
    return new ColumnSlice(col, begin, end);
  }
}
