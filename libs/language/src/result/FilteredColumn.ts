import { Comparable } from '../interpreter/compare-values';
import { ColumnLike } from './Column';

export class FilteredColumn<T = Comparable> implements ColumnLike<T> {
  private map: boolean[];
  private source: ColumnLike<T>;

  constructor(col: ColumnLike<T>, map: boolean[]) {
    this.source = col;
    this.map = map;
  }
  getData(): T[] {
    throw new Error('Method not implemented.');
  }

  static fromColumnAndMap<T = Comparable>(
    column: ColumnLike<T>,
    map: boolean[]
  ): ColumnLike<T> {
    return new FilteredColumn<T>(column, map);
  }

  get values() {
    const { values } = this.source;
    const { map } = this;
    let cursor = -1;
    return Array.from({ length: this.map.filter(Boolean).length }, () => {
      cursor += 1;
      while (!map[cursor]) {
        cursor += 1;
      }
      return values[cursor];
    });
  }

  get rowCount() {
    let count = 0;
    for (const bool of this.map) {
      count += Number(bool);
    }
    return count;
  }

  private getSourceIndex(outwardIndex: number) {
    let trueCount = -1;
    for (let sourceIndex = 0; sourceIndex < this.map.length; sourceIndex++) {
      if (this.map[sourceIndex] === true) {
        trueCount++;
        if (trueCount === outwardIndex) {
          return sourceIndex;
        }
      }
    }

    throw new Error(`panic: index not found: ${outwardIndex}`);
  }

  atIndex(wantedIndex: number) {
    return this.source.atIndex(this.getSourceIndex(wantedIndex));
  }
}
