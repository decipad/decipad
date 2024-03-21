import {
  SerializedTypes,
  Unit,
  Result,
  isColumn,
  Unknown,
  SerializedType,
  SerializedTypeKind,
} from '@decipad/remote-computer';
import { fromNumber } from '@decipad/number';
import { getDefined } from '@decipad/utils';

const fixUnit = (unit: Unit.Unit[] | undefined | null): Unit.Unit[] | null =>
  unit?.map(
    (u) =>
      ({
        ...u,
        exp: fromNumber(u.exp),
        multiplier: fromNumber(u.multiplier),
        aliasFor: u.aliasFor && fixUnit(u.aliasFor),
      } as Unit.Unit)
  ) ?? null;

export const deserializeResult = <TK extends SerializedTypeKind>(
  result: Result.Result<TK> | undefined
): Result.Result | undefined => {
  if (result == null) {
    return undefined;
  }
  const { type, value } = result;
  let replaceValue: Result.OneResult | undefined;
  let replaceType: typeof type | undefined;
  switch (type.kind) {
    case 'number':
      replaceValue = fromNumber(value);
      replaceType = {
        ...type,
        unit: fixUnit(type.unit),
      } as typeof type;
      break;
    case 'date':
      if (
        value != null &&
        typeof value !== 'symbol' &&
        typeof value !== 'object' &&
        typeof value !== 'symbol'
      ) {
        replaceValue = BigInt(value as string | number | bigint | boolean);
      } else {
        replaceValue = Unknown;
      }
      break;
    case 'column':
    case 'materialized-column':
      if (type.cellType.kind === 'number') {
        replaceValue = (value as Result.OneResult[])?.map(fromNumber);
        replaceType = {
          ...type,
          kind: 'materialized-column',
          cellType: {
            ...type.cellType,
            unit: fixUnit(type.cellType.unit),
          },
        } as typeof type;
        break;
      }
      const replacements = (value as Result.OneResult[])?.map((v) =>
        deserializeResult({ type: type.cellType, value: v } as Result.Result)
      );
      replaceValue = replacements?.map((r) => r?.value) as
        | Result.OneResult
        | undefined;
      if (replacements?.length) {
        replaceType = {
          ...type,
          cellType: getDefined(replacements[0]?.type),
        };
      }
      break;
    case 'table':
    case 'materialized-table':
      const replacementColumns = type.columnTypes.map(
        (colCellType, colIndex) => {
          const colType: SerializedType = {
            kind: 'materialized-column',
            cellType: colCellType,
            indexedBy: type.indexName,
          };
          const colValue = (value as Result.ResultMaterializedColumn)[colIndex];
          return deserializeResult({
            type: colType,
            value: colValue,
          } as Result.Result);
        }
      );
      replaceType = {
        ...type,
        kind: 'materialized-table',
        columnTypes: replacementColumns.map((col) =>
          isColumn(col?.type) ? col?.type.cellType : undefined
        ) as SerializedTypes.Table['columnTypes'],
      };
      replaceValue = replacementColumns.map(
        (col) => col?.value
      ) as Result.OneResult;
  }
  if ((replaceType ?? type) != null || (replaceValue ?? value) != null) {
    return {
      type: (replaceType ?? type) as SerializedType,
      value: (replaceValue ?? value) as Result.OneResult,
    } as Result.Result as Result.Result;
  }
  // TypeScript is confused from this point on...
  return result as unknown as Result.Result;
};
