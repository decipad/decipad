
export class TabularData {
  private data: any[] = [];
  private _columnNames: string[] = [];
  private columnCount = -1;

  addRow(row: any[]) {
    if (this.columnCount >= 0 && row.length !== this.columnCount) {
      throw new Error('expected column count to be ' + this.columnCount);
    }
    this.columnCount = row.length;
    this.data.push(row);
  }

  setColumnNames(names: string[]) {
    if (this.columnCount > 0 && names.length !== this.columnCount) {
      throw new Error('expected column count to be ' + this.columnCount);
    }
    if (names.length === 0) {
      throw new Error('no columns on table');
    }
    this.columnCount = names.length;
    this._columnNames = names;
  }

  get size(): number {
    return this.data.length;
  }

  get columnNames(): string[] {
    return Array.from(this._columnNames);
  }

  get(row: number, column: string): any {
    const columnIndex = this._columnNames.indexOf(column);
    if (columnIndex < 0) {
      throw new Error('Unknown column named ' + column);
    }
    return this.data[row][columnIndex];
  }
}