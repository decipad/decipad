import {
  Table,
  Field,
  Struct,
  Builder,
  Type,
  Utf8,
  Float64,
  Bool,
  DateMillisecond,
} from 'apache-arrow';
import { columnNameFromIndex } from './column-name';

type Value = string | boolean | number;

type Column = Value[];

export interface Sheet {
  values: Column[];
}

export function toTable(data: Sheet): Table {
  const fields: Field[] = [];
  const columns = data.values;
  for (let colIndex = 0; colIndex < columns.length; colIndex += 1) {
    const column = columns[colIndex];
    const type = columnType(column);
    const nullable = true;
    fields.push(new Field(columnNameFromIndex(colIndex), type, nullable));
  }

  const struct = new Struct(fields);
  const builder = Builder.new({ type: struct });
  for (const row of columns) {
    builder.append(row);
  }
  builder.finish();
  return Table.fromStruct(builder.toVector());
}

function columnType(column: Column) {
  let type: Type | undefined;
  for (const value of column) {
    const t = typeof value;
    let foundType: Type | undefined;
    if (t === 'boolean') {
      foundType = Type.Bool;
    } else if (t === 'string') {
      foundType = Type.Utf8;
    } else if (t === 'number') {
      foundType = typeFromNumber(value as number);
    }
    if (foundType !== undefined) {
      type = shouldOverrideWith(type, foundType);
    }
  }

  return typeInstanceFromType(type);
}

function shouldOverrideWith(oldType: Type | undefined, newType: Type): Type {
  if (oldType === undefined) {
    // no old type defined
    return newType;
  }
  if (newType === Type.Utf8) {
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

function typeFromNumber(n: number): Type {
  console.log('number:', number);
  return Type.Float64;
}
