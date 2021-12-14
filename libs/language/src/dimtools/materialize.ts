import { produce } from 'immer';
import { Column, Value } from '../interpreter/Value';
import { getDefined } from '../utils';
import type { Dimension, DimensionId, HypercubeLike } from './hypercube';
import { uniqDimensions } from './multidimensional-utils';

export function getAt(
  hc: HypercubeLike,
  coordinates: Map<string | number, number>
) {
  const uniqueDimensions = uniqDimensions(hc.dimensions);
  if (coordinates.size !== uniqueDimensions.length) {
    throw new Error(
      `panic: not enough keys: given ${[
        ...coordinates.keys(),
      ]} and wanted ${uniqueDimensions.map((d) => d.dimensionId)}`
    );
  }

  const linearArgs = hc.dimensions.map((dimVal) =>
    getDefined(coordinates.get(dimVal.dimensionId))
  );

  return hc.lowLevelGet(...linearArgs);
}

export function materializeToValue(hc: HypercubeLike): Promise<Value> | Value {
  return (async function recurse(
    dims: Dimension[],
    coordinates: Map<DimensionId, number>
  ): Promise<Value> {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return Column.fromValues(
        await Promise.all(
          Array.from({ length: firstDim.dimensionLength }, (_, i) => {
            const innerCoords = produce(coordinates, (cursor) => {
              cursor.set(firstDim.dimensionId, i);
            });
            return recurse(restDims, innerCoords);
          })
        )
      );
    } else {
      return getAt(hc, coordinates);
    }
  })(uniqDimensions(hc.dimensions), new Map());
}

export async function materialize(hc: HypercubeLike) {
  return (await materializeToValue(hc)).getData();
}
