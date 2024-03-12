import { ColumnLike } from '@decipad/column';
import type { Result, SerializedType, Value } from '@decipad/remote-computer';
import { Comparable } from '@decipad/universal-compare';

// Row layout

export interface SmartProps {
  roundings: Array<string | undefined>;
  columnIndex?: number;
  aggregationType: AggregationKind | undefined;
  aggregationExpression: string | undefined;
  aggregationResult: Result.AnyResult | undefined;
  rowSpan?: number;
  colSpan?: number;
  alignRight?: boolean;
  global?: boolean;
  rotate: boolean;
}

export interface HeaderProps {
  type?: SerializedType;
  value?: Value.Value;
  rowSpan?: number;
  colSpan?: number;
  collapsible?: boolean;
  alignRight?: boolean;
  isFullWidthRow?: boolean;
  groupId: string;
  expandedGroups: string[] | undefined;
  onChangeExpandedGroups: (expandedGroups: string[]) => void;
  groupLength: number;
  index: number;
  global?: boolean;
  rotate: boolean;
  isFirstLevelHeader: boolean;
  aggregationType?: string;
  aggregationResult: Result.Result | undefined;
  aggregationExpression: string | undefined;
  replicaCount: number;
}

export interface SmartRowColumn {
  name: string;
  result?: Result.AnyResult;
}

export interface SmartRowElement {
  elementType: 'smartrow';
  id?: string;
  type?: SerializedType;
  value?: Value.Value;
  aggregationExpression: string | undefined;
  children: DataGroup[];
  global?: boolean;
}

export interface DataGroupElement {
  elementType: 'group';
  id?: string;
  type?: SerializedType;
  value?: Value.Value;
  children: DataGroup[];
  collapsible?: boolean;
  global?: boolean;
  aggregationResult: Result.Result | undefined;
  aggregationExpression: string | undefined;
  replicaCount: number;
}

export type DataGroup = DataGroupElement | SmartRowElement;

export type DataViewDataLayout = DataGroup[];

// Data

export interface Column {
  name: string;
  blockId?: string;
  type: SerializedType;
}

export interface VirtualColumn {
  name: string;
  blockId?: string;
  type: SerializedType;
  value: ColumnLike<Comparable>;
}

// Aggregations

export type AggregationKind = string;

export type Aggregator = (params: {
  expressionFilter: string;
  columnType: string;
}) => string | undefined;
