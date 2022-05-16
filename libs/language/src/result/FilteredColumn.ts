import { Comparable } from '../interpreter/compare-values';
import { ColumnLike } from './Column';

export class FilteredColumn implements ColumnLike {
  private map: boolean[];
  private source: ColumnLike;

  constructor(col: ColumnLike, map: boolean[]) {
    this.source = col;
    this.map = map;
  }
  getData(): Comparable[] {
    throw new Error('Method not implemented.');
  }

  static fromColumnAndMap(column: ColumnLike, map: boolean[]): ColumnLike {
    return new FilteredColumn(column, map);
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
