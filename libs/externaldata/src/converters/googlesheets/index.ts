import {
  Table,
  Type,
  Utf8,
  Float64,
  Bool,
  DateMillisecond,
  Vector,
  FloatVector,
  BoolVector,
  Utf8Vector,
  DateVector,
} from '@apache-arrow/es5-cjs';
import { columnNameFromIndex } from './column-name';

type Value = string | boolean | number;

type Column = Value[];

export interface Sheet {
  values: Column[];
}

export function toTable(data: Sheet): Table {
  const columnNames: string[] = [];
  const types: Type[] = [];
  const columns = data.values;
  for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
    const column = columns[colIndex];
    columnNames.push(columnNameFromIndex(colIndex));
    types.push(columnType(column));
  }

  const vectors = types.map((type, index) =>
    columnToArrowVector(type, columns[index])
  );
  return Table.new(vectors, columnNames);
}

function columnToArrowVector(type: Type, data: Value[]): Vector {
  switch (type) {
    case Type.Bool:
      return BoolVector.from(data);
    case Type.Float:
    case Type.Float16:
    case Type.Float32:
    case Type.Float64:
      return FloatVector.from(new Float64Array(data as number[]));
    case Type.DateMillisecond:
      return DateVector.from(new Uint32Array(data as number[]));
    case Type.Utf8:
      return Utf8Vector.from(data);
    default:
      throw new Error(
        `don't know how to translate arrow type ${type} into a vector`
      );
  }
}

function columnType(column: Column): Type {
  let type: Type | undefined;
  for (const value of column) {
    const t = typeof value;
    let foundType: Type | undefined;
    if (t === 'boolean') {
      foundType = Type.Bool;
    } else if (t === 'string') {
      foundType = Type.Utf8;
    } else if (t === 'number') {
      foundType = typeFromNumber(/* value as number */);
    }
    if (foundType !== undefined) {
      type = shouldOverrideWith(type, foundType);
    }
  }

  return type;
}

function shouldOverrideWith(oldType: Type | undefined, newType: Type): Type {
  if (oldType === undefined || newType === Type.Utf8) {
    // string is weaker, so it always overrides
    return newType;
  }
  if (oldType !== newType) {
    // default to string when columns have mixed types
    return Type.Utf8;
  }
  return newType;
}

function typeInstanceFromType(type: Type | undefined) {
  switch (type) {
    case Type.Bool:
      return new Bool();
    case Type.Float64:
      return new Float64();
    case Type.DateMillisecond:
      return new DateMillisecond();
  }

  return new Utf8();
}

function typeFromNumber(): Type {
  return Type.Float64;
}
