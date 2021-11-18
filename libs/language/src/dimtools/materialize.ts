import { produce } from 'immer';
import uniqBy from 'lodash.uniqby';
import { OneResult } from '../interpreter/interpreter-types';
import { Column, Value } from '../interpreter/Value';
import { getDefined } from '../utils';
import type { Dimension, HypercubeLike } from './hypercube';
import { uniqDimensions } from './multidimensional-utils';

export function materializeToValue(hc: HypercubeLike): Value {
  return (function recurse(
    dims: Dimension[],
    coordinates: Map<string | number, number>
  ): Value {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return Column.fromValues(
        Array.from({ length: firstDim.dimensionLength }, (_, i) => {
          const furtherCoordinates = produce(coordinates, (cursor) => {
            cursor.set(firstDim.dimensionId, i);
          });
          return recurse(restDims, furtherCoordinates);
        })
      );
    } else {
      return getAt(hc, coordinates);
    }
  })(uniqDimensions(hc.dimensions), new Map());
}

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

export function materialize(hc: HypercubeLike) {
  const dims = uniqBy(hc.dimensions, 'dimensionId');

  const recurse = (
    dims: Dimension[],
    coordinates: Map<string | number, number>
  ): OneResult => {
    if (dims.length > 0) {
      const [firstDim, ...restDims] = dims;
      return Array.from({ length: firstDim.dimensionLength }, (_, i) => {
        const innerCoords = produce(coordinates, (cursor) => {
          cursor.set(firstDim.dimensionId, i);
        });
        return recurse(restDims, innerCoords);
      });
    } else {
      return getAt(hc, coordinates).getData();
    }
  };

  return recurse(dims, new Map());
}
