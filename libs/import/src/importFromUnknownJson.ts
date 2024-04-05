import type { Result, SerializedTypes } from '@decipad/remote-computer';
import { isColumn, Unknown, buildResult } from '@decipad/remote-computer';
import type { ColIndex, TableCellType } from '@decipad/editor-types';
import { N } from '@decipad/number';
import {
  columnNameFromIndex,
  inferNumber,
  inferType,
  parseBoolean,
  parseDate,
} from '@decipad/parse';
import stringify from 'json-stringify-safe';
import type { ImportOptions } from './import';
import { errorResult } from './utils/errorResult';
import { normalizeColumnName } from './utils/normalizeColumnName';
import { rowsToColumns } from './utils/rowsToColumns';
import { sameType } from './utils/sameType';
import { selectUsingJsonPath } from './utils/selectUsingJsonPath';
import omit from 'lodash.omit';
import { Computer } from '@decipad/computer';

const importTableFromArray = async (
  arr: Array<unknown>,
  options: ImportOptions
): Promise<Result.Result> => {
  if (arr.length === 0) {
    return errorResult('Don`t know how to import empty array');
  }

  return importTableFromObject(
    Object.fromEntries(
      arr.map((elem, index) => [columnNameFromIndex(index), elem])
    ),
    options
  );
};

const importFromArray = async (
  arr: Array<unknown>,
  options: ImportOptions,
  cohersion?: TableCellType
): Promise<Result.Result> => {
  if (arr.length === 0) {
    return {
      type: {
        kind: 'anything',
      },
      value: Unknown,
    };
  }
  if (arr.some((elem) => Array.isArray(elem))) {
    return importTableFromArray(arr, options);
  }

  const results = await Promise.all(
    arr.map((cell) => importFromUnknownJson(cell, options, cohersion))
  );

  if (!sameType(results.map(({ type }) => type))) {
    // return errorResult('not all elements of array are of same type');
    return buildResult(
      {
        kind: 'column',
        indexedBy: null,
        cellType: {
          kind: 'string',
        },
      },
      results.map((r) => r.value as Result.OneResult)
    ) as Result.Result;
  }

  //
  // Find sensible defaults.
  //

  return buildResult(
    {
      kind: 'column',
      indexedBy: null,
      cellType: results[0].type,
    },
    results.map((r) => r.value as Result.OneResult)
  ) as Result.Result;
};

const importTableFromObject = async (
  obj: Record<string, unknown>,
  options: ImportOptions
): Promise<Result.AnyResult> => {
  const values = Object.values(obj);
  if (values.length < 0) {
    return errorResult('Don`t know how to import an empty object');
  }
  const results = await Promise.all(
    values
      .map((value, index) => [index, value])
      .map(([index, value]) =>
        importFromUnknownJson(
          value,
          options,
          options.columnTypeCoercions?.[index as ColIndex]
        )
      )
  );

  const value = results.map((res) => {
    if (res.value == null) {
      return Unknown;
    }
    if (isColumn(res.type)) {
      return res.value as Result.Result['value'];
    }
    if (res.type.kind === 'type-error') {
      return res.value as Result.Result['value'];
    }
    return [res.value] as Result.Result['value'];
  }) as Result.Result<'materialized-table'>['value'];

  const columnNames = Object.keys(obj).map(normalizeColumnName);

  return buildResult(
    {
      kind: 'materialized-table',
      columnNames,
      columnTypes: results.map((res) => {
        if (isColumn(res.type)) {
          return res.type.cellType;
        }
        return res.type;
      }),
      indexName: columnNames[0],
    },
    value
  );
};

interface ToStringable {
  toString: () => string;
}

// eslint-disable-next-line complexity
const internalImportFromUnknownJson = async (
  _json: unknown,
  { jsonPath, ...options }: ImportOptions,
  cohersion?: TableCellType
): Promise<Result.Result> => {
  const json = jsonPath ? selectUsingJsonPath(_json, jsonPath) : _json;
  if (Array.isArray(json)) {
    return importFromArray(
      json,
      omit(options, 'columnTypeCoercions'),
      cohersion
    );
  }

  if (
    typeof json === 'undefined' ||
    typeof json === 'symbol' ||
    typeof json === 'function'
  ) {
    throw new Error(`Dont know what to do with ${stringify(typeof json)}`);
  }

  const puntedJson = json as object | bigint | number | boolean | string;

  if (cohersion == null) {
    switch (typeof puntedJson) {
      case 'object':
        return importTableFromObject(json as Record<string, unknown>, options);
      case 'bigint':
      case 'number':
        return {
          type: {
            kind: 'number',
            unit: null,
          },
          value: N(puntedJson),
        };
      case 'boolean':
        return {
          type: {
            kind: 'boolean',
          },
          value: puntedJson,
        };
      case 'string': {
        const inferredType = await inferNumber(new Computer(), puntedJson);

        if (inferredType == null) {
          return {
            type: {
              kind: 'string',
            },
            value: puntedJson,
          };
        }

        return {
          type: inferredType.type,
          value: puntedJson,
        };
      }
      default: {
        throw new Error('Reached default, shouldnt happen');
      }
    }
  }

  const nonObjectJson = json as bigint | number | boolean | string;

  switch (cohersion.kind) {
    case 'string':
      return {
        type: {
          kind: 'string',
        },
        value: nonObjectJson.toString(),
      };
    case 'date': {
      //
      // We should be able to try and parse these into dates.
      //

      let unixDate = 0n;
      if (typeof nonObjectJson === 'string') {
        let parsedDate = new Date(nonObjectJson);
        if (parsedDate.toString() === 'Invalid Date') {
          parsedDate = new Date(0);
        }

        unixDate = BigInt(parsedDate.getTime());
      } else if (typeof nonObjectJson === 'boolean') {
        unixDate = BigInt(new Date(0).getTime());
      } else {
        unixDate = BigInt(nonObjectJson);
      }

      return {
        type: cohersion,
        value: unixDate,
      };
    }
    case 'number': {
      let num = 0;
      if (typeof nonObjectJson === 'string') {
        num = parseFloat(nonObjectJson);
      } else if (typeof nonObjectJson === 'boolean') {
        num = nonObjectJson ? 1 : 0;
      } else {
        num = Number(nonObjectJson);
      }

      // continue here

      return {};
    }

    case 'boolean': {
    }
  }

  // if (cohersion?.kind === 'string') {
  //   return {
  //     type: {
  //       ...cohersion,
  //     },
  //     value: (json as ToStringable).toString(),
  //   };
  // }
  //
  // if ((tof === 'number' || tof === 'bigint') && cohersion?.kind === 'date') {
  //   return {
  //     type: {
  //       ...cohersion,
  //     },
  //     value: BigInt(json as number),
  //   };
  // }
  //
  // if (
  //   tof === 'number' ||
  //   tof === 'bigint' ||
  //   (tof === 'string' && cohersion?.kind === 'number')
  // ) {
  //   const type: SerializedTypes.Number =
  //     cohersion?.kind === 'number' ? cohersion : { kind: 'number' };
  //   return {
  //     type,
  //     value: N(json as number | bigint | string),
  //   };
  // }
  // if (
  //   tof === 'boolean' ||
  //   (tof === 'string' && cohersion?.kind === 'boolean')
  // ) {
  //   return {
  //     type: {
  //       kind: 'boolean',
  //     },
  //     value:
  //       tof === 'boolean' ? (json as boolean) : parseBoolean(json as string),
  //   };
  // }
  //
  // if (tof === 'string') {
  //   const value = (json as string).trim();
  //   if (cohersion?.kind === 'date') {
  //     const date = parseDate(value, cohersion.date);
  //     if (date) {
  //       return {
  //         type: { ...cohersion },
  //         value: date.date,
  //       };
  //     }
  //   }
  //   return {
  //     type: {
  //       kind: 'string',
  //     },
  //     value: json as string,
  //   };
  // }
  //
  // throw new Error(`Don't know what to do with ${stringify(_json)}`);
};

export const importFromUnknownJson = async (
  json: unknown,
  options: ImportOptions,
  cohersion?: TableCellType
): Promise<Result.Result> =>
  rowsToColumns(await internalImportFromUnknownJson(json, options, cohersion));
