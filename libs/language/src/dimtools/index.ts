import { getDefined, allMatch } from '../utils';
import { Type, build as t } from '../type';
import * as Values from '../interpreter/Value';

const arrayOfOnes = (length: number) => Array.from({ length }, () => 1);

const validateCardinalities = <T extends { cardinality: number }>(
  args: T[],
  expectedCardinalities: number[]
) => args.every((arg, i) => arg.cardinality >= expectedCardinalities[i]);

const compareDimensions = (a: Type, b: Type) => {
  const columnSizesMatch =
    a.columnSize === 'unknown' || b.columnSize === 'unknown'
      ? true
      : a.columnSize === b.columnSize;

  const dimensionsMatch =
    a.indexedBy == null || b.indexedBy == null
      ? true
      : a.indexedBy === b.indexedBy;

  return columnSizesMatch && dimensionsMatch;
};

// Takes a function expects a certain cardinality in each argument,
// and arguments that might have a higher cardinality. Higher cardinality
// arguments are looped over, constructing a result that's higher dimension.
//
// Examples:
// [a, b] calls the function with (a, b)
// [[a], [b]] calls the function with (a, b)
// [[a, b], [c, d]] calls the function with (a, c) and (b, d)
export const automapTypes = (
  types: Type[],
  op: (types: Type[]) => Type,
  expectedCardinalities = arrayOfOnes(types.length)
): Type => {
  function recurse(types: Type[]): Type {
    const toMapOver = types.filter(
      (t, i) => t.cardinality > expectedCardinalities[i]
    );
    const [firstToMapOver, secondToMapOver, ...restToMapOver] = toMapOver;
    const mapLength = firstToMapOver?.columnSize;

    if (mapLength != null) {
      if (allMatch(toMapOver, compareDimensions)) {
        // When an argument is higher-dimensional than expected,
        // the result of the call is also higher dimensional.
        // To achieve this we essentially do .map(fargs => recurse(fargs))
        const mappedValues = types.map((t) =>
          toMapOver.includes(t) ? getDefined(t.cellType) : t
        );
        const idx = firstToMapOver.indexedBy;

        return t.column(recurse(mappedValues), mapLength, idx);
      } else if (
        firstToMapOver?.indexedBy != null &&
        secondToMapOver?.indexedBy != null &&
        secondToMapOver?.columnSize != null
      ) {
        // When two or more arguments have non-matching indices
        // We can raise a dimension by wrapping the results of
        // the first used dimension in a column

        // TODO incomplete AF
        return t.column(
          // first dimension
          t.column(
            recurse([secondToMapOver.cellType!, ...restToMapOver]),
            secondToMapOver.columnSize,
            secondToMapOver.indexedBy
          ),
          mapLength,
          firstToMapOver.indexedBy
        );
      } else {
        return t.impossible('Mismatched column lengths');
      }
    } else {
      return op(types);
    }
  }

  if (validateCardinalities(types, expectedCardinalities)) {
    return recurse(types);
  } else {
    return t.impossible('A column is required');
  }
};

const getRowCount = (v?: Values.Value) =>
  (v as Values.Column | undefined)?.rowCount ?? null;

type IndexNames = (string | null)[];

const dimensionForProduct = (indexNames: IndexNames) =>
  indexNames.find((name) => name != null);

const removeDimensionName = (indexNames: IndexNames, dim: string) =>
  indexNames.map((x) => (x === dim ? null : x));

// Extremely symmetric with the above function
export const automapValues = (
  values: Values.Value[],
  mapFn: (values: Values.Value[]) => Values.Value,
  expectedCardinalities = arrayOfOnes(values.length),
  indexNames: IndexNames = values.map(() => null)
): Values.Value => {
  function recurse(
    values: Values.Value[],
    indexNames: IndexNames
  ): Values.Value {
    const firstDimension = dimensionForProduct(indexNames);

    if (firstDimension) {
      const dimensionLength = (
        values[indexNames.indexOf(firstDimension)] as Values.Column
      ).values.length;

      // TODO assuming first arg here is a column of scalars
      const mappedValues = Array.from(
        { length: dimensionLength },
        (_, rowIndex) => {
          const loweredArguments: Values.SimpleValue[] = values.map(
            (value, argIndex) =>
              indexNames[argIndex] === firstDimension
                ? (value as Values.Column).values[rowIndex]
                : value
          );

          return recurse(
            loweredArguments,
            removeDimensionName(indexNames, firstDimension)
          );
        }
      );

      return Values.Column.fromValues(mappedValues);
    }

    const toMapOver = values.filter(
      (t, i) => t.cardinality > expectedCardinalities[i]
    );
    const [firstToMapOver] = toMapOver;
    const mapLength = (firstToMapOver as Values.Column | undefined)?.rowCount;

    if (mapLength != null) {
      if (allMatch(toMapOver, (a, b) => getRowCount(a) === getRowCount(b))) {
        // When an argument is higher-dimensional than expected,
        // the result of the call is also higher dimensional.
        // To achieve this we essentially do .map(fargs => recurse(fargs))
        const mappedValues = Array.from(
          { length: mapLength },
          (_, rowIndex) => {
            const thisRow = values.map((value) =>
              toMapOver.includes(value)
                ? (value as Values.Column).values[rowIndex]
                : value
            );

            return recurse(thisRow, indexNames);
          }
        );

        return Values.Column.fromValues(mappedValues);
      } else {
        throw new Error('panic: mismatched column lengths');
      }
    } else {
      return mapFn(values);
    }
  }

  if (validateCardinalities(values, expectedCardinalities)) {
    return recurse(values, indexNames);
  } else {
    throw new Error('panic: one or more cardinalities are too low');
  }
};
