export interface ColumnLike<TValue> {
  values(): AsyncGenerator<TValue>;
  atIndex(i: number): Promise<TValue | undefined>;
  readonly rowCount: number;
}
