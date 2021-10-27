import { getDefined } from '@decipad/utils';
import { produce } from 'immer';

import * as Value from '../interpreter/Value';
import { Type } from '../type';
import { getInstanceof } from '../utils';

export const linearizeType = (type: Type): Type[] =>
  type.cellType ? [type, ...linearizeType(type.cellType)] : [type];

export const deLinearizeType = (types: Type[]): Type =>
  types.length === 1
    ? types[0]
    : produce(types[0], (type) => {
        type.cellType = deLinearizeType(types.slice(1));
      });

const separateTypesForSorting = (
  onTop: string | null,
  type: Type
): [Type[], Type[], Type] => {
  const linearTypes = linearizeType(type);

  const zeroDimensionalTip = getDefined(linearTypes.pop());

  const typesOnTop = linearTypes.filter((t) => t.indexedBy === onTop);
  const remainder = linearTypes.filter((t) => t.indexedBy !== onTop);

  return [typesOnTop, remainder, zeroDimensionalTip];
};

export const sortTypeDimensions = (onTop: string | null, type: Type): Type => {
  const separated = separateTypesForSorting(onTop, type);

  return deLinearizeType(separated.flat());
};

const getColumnAtDimensionIndex = (
  col: Value.Column,
  index: number
): Value.Column => {
  if (index === 0) return col;
  else
    return getColumnAtDimensionIndex(col.values[0] as Value.Column, index - 1);
};

const advanceIndices = (indices: number[], lengths: number[]) => {
  indices = [...indices];
  let i = indices.length;

  while (i-- > 0) {
    if (indices[i] < lengths[i] - 1) {
      indices[i]++;

      i++;
      for (; i < indices.length; i++) {
        indices[i] = 0;
      }

      return indices;
    }
  }

  return null;
};

export function* getIndices(
  firstOnes: boolean[],
  lengths: number[]
): Generator<number[]> {
  const placedFirst = lengths.filter((_, i) => firstOnes[i]);
  const theOtherOnes = lengths.filter((_, i) => !firstOnes[i]);
  lengths = [...placedFirst, ...theOtherOnes];

  const indicesToWhereTheyWerePlaced = (() => {
    let firstI = 0;
    let remainingI = placedFirst.length;

    return firstOnes.map((isFirst) => {
      if (isFirst) {
        return firstI++;
      } else {
        return remainingI++;
      }
    });
  })();

  let indices: number[] | null = lengths.map(() => 0);

  yield indices;

  while (indices != null) {
    indices = advanceIndices(indices, lengths);

    if (indices != null) {
      yield indicesToWhereTheyWerePlaced.map(
        /* eslint-disable-next-line no-loop-func */
        (targetIndex) => (indices as number[])[targetIndex]
      );
    }
  }
}

export const sortValueDimensions = (
  onTop: string | null,
  type: Type,
  value: Value.Column
): Value.Column => {
  const linearTypes = linearizeType(type);
  const linearTypesWithoutScalar = linearizeType(type).slice(0, -1);
  const [typesOnTop, remainingTypes] = separateTypesForSorting(onTop, type);

  const oldDimensionLengths = (function recurse(
    value: Value.Column,
    index: number
  ): number[] {
    const thisType = linearTypes[index];
    if (thisType.cellType?.cellType) {
      const firstCell = getInstanceof(value.values[0], Value.Column);
      return [value.rowCount, ...recurse(firstCell, index + 1)];
    } else {
      return [value.rowCount];
    }
  })(value, 0);

  const newDimensionLengths = [typesOnTop, remainingTypes]
    .flat()
    .map((type) => {
      const indexWhereThisCameFrom = linearTypes.indexOf(type);
      if (indexWhereThisCameFrom === -1) {
        throw new Error('panic: negative index');
      }

      const anyColumnAtThatDimension = getColumnAtDimensionIndex(
        value,
        indexWhereThisCameFrom
      );

      return anyColumnAtThatDimension.rowCount;
    });

  const firstToIterate = linearTypesWithoutScalar.map((t) =>
    typesOnTop.includes(t)
  );

  const columnAtCursor = (cursor: number[]) => {
    let index: number | undefined;
    let valueAt: Value.Column = value;

    while ((index = cursor.shift()) != null) {
      valueAt = valueAt.values[index] as Value.Column;
    }

    return getDefined(valueAt);
  };

  const allCursors: number[][] = Array.from(
    getIndices(firstToIterate, oldDimensionLengths)
  );

  let i = 0;
  const next = () => {
    const column = columnAtCursor(allCursors[i]);
    i++;
    return column;
  };

  return (function recurse(lengths: number[]): Value.Column {
    const [firstLength, ...restLengths] = lengths;

    if (lengths.length > 1) {
      return Value.Column.fromValues(
        Array.from({ length: firstLength }, () => recurse(restLengths))
      );
    } else {
      return Value.Column.fromValues(Array.from({ length: firstLength }, next));
    }
  })(newDimensionLengths);
};
