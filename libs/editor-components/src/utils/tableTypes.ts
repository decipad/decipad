import { Result } from '@decipad/language';

interface SerializedFraction {
  n: bigint;
  d: bigint;
  s: bigint;
}

export type NumberAggregation = Record<
  'sum' | 'avg' | 'med' | 'min' | 'max',
  SerializedFraction
>;
export type StringAggregation = {
  uniq: bigint;
  top: {
    value: string;
    occurrences: bigint;
  };
};
type DateAggregation =
  | Record<'min' | 'max', bigint>
  | Record<'span', [bigint, bigint]>;

interface TUnit<TNumberType> {
  unit: string;
  exp: TNumberType;
  multiplier: TNumberType;
  known: boolean;
  aliasFor?: TUnits<TNumberType>;
  enforceMultiplier?: boolean;
}

interface TUnits<TNumberType> {
  type: 'units';
  args: TUnit<TNumberType>[];
}

type SerializedUnits = TUnits<SerializedFraction>;

type TimeSpecificity =
  | 'year'
  | 'month'
  | 'day'
  | 'hour'
  | 'minute'
  | 'second'
  | 'millisecond';

type SerializedType = Readonly<
  | {
      kind: 'number';
      unit: SerializedUnits | null;
    }
  | { kind: 'string' }
  | {
      kind: 'date';
      date: TimeSpecificity;
    }
>;
export type TableColumnKind = SerializedType['kind'];
export type Aggregation<K extends TableColumnKind> = K extends 'number'
  ? NumberAggregation
  : K extends 'string'
  ? StringAggregation
  : K extends 'date'
  ? DateAggregation
  : never;

export type TableCellType<K extends TableColumnKind = TableColumnKind> =
  Extract<SerializedType, { kind: K }>;

export interface TableColumn<K extends TableColumnKind = TableColumnKind> {
  columnName: string;
  cells: string[];
  cellType: TableCellType<K>;
  aggregations: Set<keyof Aggregation<K>>;
}

export interface TableData {
  variableName: string;
  columns: TableColumn[];
}

export type AggregateColumn = <
  K extends TableColumnKind,
  A extends keyof Aggregation<K>
>(
  column: TableColumn<K>,
  aggregation: A
) => Promise<Result>;
