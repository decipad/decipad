import { ColumnLike, Value } from '../interpreter/Value';

export type DimensionId = string | number;
export interface Dimension {
  dimensionId: DimensionId;
  dimensionLength: number;
}

// ColumnLike extends Value so this is a Value too
export interface HypercubeLike extends ColumnLike {
  lowLevelGet: (...indices: number[]) => Value;
  dimensions: Dimension[];
}

export type OperationFunction = (values: Value[]) => Value;
