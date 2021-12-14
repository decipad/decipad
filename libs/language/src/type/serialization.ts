import { buildType as t, Type, AST } from '..';
import { Time } from '../date';
import { ErrSpec, InferError } from './InferError';

export type SerializedType =
  | { kind: 'number'; unit: AST.Units | null }
  | { kind: 'boolean' }
  | { kind: 'string' }
  | { kind: 'date'; date: Time.Specificity }
  | { kind: 'range'; rangeOf: SerializedType }
  | {
      kind: 'column';
      indexedBy: string | null;
      cellType: SerializedType;
      columnSize: number | 'unknown';
    }
  | {
      kind: 'table';
      indexName: string | null;
      tableLength: number | 'unknown';
      columnTypes: SerializedType[];
      columnNames: string[];
    }
  | { kind: 'row'; rowCellTypes: SerializedType[]; rowCellNames: string[] }
  | { kind: 'time-quantity'; timeUnits: Time.Unit[] }
  | { kind: 'function'; def?: AST.FunctionDefinition }
  | { kind: 'type-error'; errorCause: ErrSpec };

export function serializeType(type: Type): SerializedType {
  if (type.type === 'number') {
    return { kind: 'number', unit: type.unit };
  } else if (type.type === 'string') {
    return { kind: 'string' };
  } else if (type.type === 'boolean') {
    return { kind: 'boolean' };
  } else if (type.date) {
    return { kind: 'date', date: type.date };
  } else if (type.timeUnits) {
    return { kind: 'time-quantity', timeUnits: type.timeUnits };
  } else if (type.rangeOf) {
    return { kind: 'range', rangeOf: serializeType(type.rangeOf) };
  } else if (type.cellType && type.columnSize) {
    return {
      kind: 'column',
      indexedBy: type.indexedBy,
      cellType: serializeType(type.cellType),
      columnSize: type.columnSize,
    };
  } else if (type.columnTypes && type.columnNames && type.tableLength) {
    return {
      kind: 'table',
      indexName: type.indexName,
      tableLength: type.tableLength,
      columnTypes: type.columnTypes.map((t) => serializeType(t)),
      columnNames: type.columnNames,
    };
  } else if (type.rowCellTypes && type.rowCellNames) {
    return {
      kind: 'row',
      rowCellTypes: type.rowCellTypes.map((t) => serializeType(t)),
      rowCellNames: type.rowCellNames,
    };
  } else if (type.functionness) {
    return { kind: 'function', def: type.node as AST.FunctionDefinition };
  } else if (type.errorCause) {
    return { kind: 'type-error', errorCause: type.errorCause.spec };
  }

  /* istanbul ignore next */
  throw new Error('panic: serializing invalid type');
}

/* eslint-disable-next-line consistent-return */
export async function deserializeType(type: SerializedType): Promise<Type> {
  switch (type.kind) {
    case 'number':
      return t.number(type.unit);
    case 'string':
      return t.scalar('string');
    case 'boolean':
      return t.scalar('boolean');
    case 'date':
      return t.date(type.date);
    case 'range':
      return t.range(await deserializeType(type.rangeOf));
    case 'column':
      return t.column(await deserializeType(type.cellType), type.columnSize);
    case 'table':
      const { tableLength, columnTypes, columnNames } = type;
      return t.table({
        length: tableLength,
        columnTypes: await Promise.all(
          columnTypes.map((t) => deserializeType(t))
        ),
        columnNames,
      });
    case 'row':
      return t.row(
        await Promise.all(type.rowCellTypes.map((t) => deserializeType(t))),
        type.rowCellNames
      );
    case 'time-quantity':
      return t.timeQuantity(type.timeUnits);
    case 'function':
      return t.funktion(type.def);
    case 'type-error':
      return t.impossible(new InferError(type.errorCause));
  }
}
