import { getDefined } from '@decipad/utils';
import { buildType as t, Type } from '..';
import { InferError } from './InferError';
import {
  SerializedType,
  SerializedTypes,
  SerializedTypeKind,
} from './SerializedType';

export type { SerializedType, SerializedTypes, SerializedTypeKind };

export function serializeType(type: Type | SerializedType): SerializedType {
  if (!(type instanceof Type)) {
    // Already serialized
    return type;
  }
  const serializedType = ((): SerializedType | null => {
    if (type.cellType) {
      return {
        kind: 'column',
        indexedBy: type.indexedBy,
        cellType: serializeType(type.cellType),
      };
    } else if (type.columnTypes && type.columnNames) {
      return {
        kind: 'table',
        indexName: type.indexName,
        columnTypes: type.columnTypes.map((t) => serializeType(t)),
        columnNames: type.columnNames,
      };
    } else if (type.rowCellTypes && type.rowCellNames) {
      return {
        kind: 'row',
        rowIndexName: type.rowIndexName,
        rowCellTypes: type.rowCellTypes.map((t) => serializeType(t)),
        rowCellNames: type.rowCellNames,
      };
    } else if (type.type === 'number') {
      if (type.numberFormat === 'percentage' && type.unit?.length) {
        throw new Error('Cannot serialize a percentage number with a unit');
      }

      if (type.numberFormat) {
        return {
          kind: 'number',
          numberFormat: type.numberFormat,
        };
      }

      if (type.numberError) {
        return {
          kind: 'number',
          unit: type.unit?.length ? type.unit : null,
          numberError: type.numberError,
        };
      }

      return {
        kind: 'number',
        unit: type.unit?.length ? type.unit : null,
      };
    } else if (type.type === 'boolean') {
      return { kind: 'boolean' };
    } else if (type.type === 'string') {
      return { kind: 'string' };
    } else if (type.date) {
      return { kind: 'date', date: type.date };
    } else if (type.rangeOf) {
      return { kind: 'range', rangeOf: serializeType(type.rangeOf) };
    } else if (type.nothingness) {
      return { kind: 'nothing' };
    } else if (type.anythingness) {
      return { kind: 'anything' };
    } else if (type.functionness) {
      return {
        kind: 'function',
        name: getDefined(type.functionName),
        argCount: type.functionArgCount,
        ast: type.node,
      };
    } else if (type.errorCause) {
      return {
        kind: 'type-error',
        errorCause: type.errorCause.spec,
        errorLocation: type.node
          ? {
              start: type.node.start,
              end: type.node.end,
            }
          : undefined,
      };
    }

    return null;
  })();

  if (serializedType != null) {
    return propagateSymbol(type, serializedType);
  }

  /* istanbul ignore next */
  console.error(type);
  throw new Error(`panic: serializing invalid type ${type.type}`);
}

/* eslint-disable-next-line consistent-return */
export function deserializeType(type: Type | SerializedType): Type {
  if (type instanceof Type) {
    return type;
  }
  return propagateSymbol(
    type,
    (() => {
      switch (type.kind) {
        case 'number':
          return t.number(type.unit, type.numberFormat, type.numberError);
        case 'string':
          return t.string();
        case 'boolean':
          return t.boolean();
        case 'date':
          return t.date(type.date);
        case 'range':
          return t.range(deserializeType(type.rangeOf));
        case 'column':
          return t.column(deserializeType(type.cellType), type.indexedBy);
        case 'table':
          const { columnTypes, columnNames } = type;
          return t.table({
            columnTypes: columnTypes.map((t) => deserializeType(t)),
            columnNames,
          });
        case 'row':
          return t.row(
            type.rowCellTypes.map((t) => deserializeType(t)),
            type.rowCellNames,
            type.rowIndexName
          );
        case 'nothing':
          return t.nothing();
        case 'anything':
          return t.nothing();
        case 'function':
          return t.functionPlaceholder(type.name, type.argCount);
        case 'type-error':
          return t.impossible(new InferError(type.errorCause));
        case 'external':
          return t.resolvable(
            type.resolvedTo && deserializeType(type.resolvedTo)
          );
      }
    })()
  );
}

/** give the symbol in fromT (if any) to toT */
function propagateSymbol<T extends Type | SerializedType>(
  fromT: Type | SerializedType,
  toT: T
): T {
  if (fromT.symbol) {
    return { ...toT, symbol: fromT.symbol };
  }
  return toT;
}
