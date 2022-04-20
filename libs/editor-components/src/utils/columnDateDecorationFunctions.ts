import {
  OneResult,
  serializeType,
  buildType as t,
  Result,
  SerializedType,
} from '@decipad/language';
import { AggregateColumn, DateAggregation } from '@decipad/editor-types';

type Aggregation = () => Promise<Result>;

type ColumnDateDecorations = {
  min: Aggregation;
  max: Aggregation;
  span: Aggregation;
};

export const buildColumnDateDecoration = (
  column: OneResult[],
  type: SerializedType
): ColumnDateDecorations => {
  if (type.kind !== 'date') {
    throw new Error('Expecting date');
  }

  const min = async () => {
    const value =
      column.reduce<bigint | undefined>((localMin, cell: OneResult) => {
        if (typeof cell === 'bigint') {
          if (localMin === undefined || cell < localMin) {
            return cell;
          }
        }
        return localMin;
      }, undefined) || 0n;

    return {
      value,
      type: serializeType(t.date(type.date)),
    };
  };

  const max = async () => {
    const value =
      column.reduce<bigint | undefined>((localMax, cell: OneResult) => {
        if (typeof cell === 'bigint') {
          if (localMax === undefined || cell > localMax) {
            return cell;
          }
        }
        return localMax;
      }, undefined) || 0n;

    return {
      value,
      type: serializeType(t.date(type.date)),
    };
  };

  const span = async () => {
    const from = await min();
    const to = await max();

    return {
      value: [from.value, to.value],
      type: serializeType(t.range(t.date(type.date))),
    };
  };

  return {
    min,
    max,
    span,
  };
};

export const columnDateDecoration = (
  column: OneResult[]
): AggregateColumn<'date', DateAggregation> => {
  return async (col, aggregation): Promise<Result> => {
    const aggregations = buildColumnDateDecoration(column, col.cellType);
    const resultFn = aggregations[aggregation];
    if (typeof resultFn === 'function') {
      const result = resultFn();
      return result;
    }
    throw new Error(`do not suport aggregation ${aggregation}`);
  };
};
