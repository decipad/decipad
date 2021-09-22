import {
  Table,
  Field,
  Struct,
  Builder,
  Utf8,
  Utf8Vector,
  Float64,
  FloatVector,
  Bool,
  BoolVector,
  DateMillisecond,
  DateMillisecondVector,
} from '@apache-arrow/es5-cjs';
import parseCSV from 'csv-parse';
import { Buffer } from 'buffer';
import { cast } from './cast';
import { DataTable } from './DataTable';
import { bufferBody } from './buffer-body';

type AcceptableType = number | boolean | string | Date;

function columnArrayCtor(data: AcceptableType[]) {
  for (let rowIndex = 0; rowIndex < data.length; rowIndex += 1) {
    const cell = data[rowIndex];
    if (cell instanceof Date) {
      return DateMillisecondVector.from;
    }
    switch (typeof cell) {
      case 'boolean':
        return BoolVector.from;
      case 'number':
        return FloatVector.from;
      case 'string':
        return Utf8Vector.from;
    }
  }
  // return default type string
  return Utf8Vector.from;
}

function columnType(data: AcceptableType[][], columnIndex: number) {
  for (let rowIndex = 0; rowIndex < data.length; rowIndex += 1) {
    const row = data[rowIndex] || [];
    const cell = row[columnIndex];
    if (cell instanceof Date) {
      return new DateMillisecond();
    }
    switch (typeof cell) {
      case 'boolean':
        return new Bool();
      case 'number':
        return new Float64();
      case 'string':
        return new Utf8();
    }
  }
  // return default type string
  return new Utf8();
}

function column(data: AcceptableType[][], columnIndex: number) {
  return columnArrayCtor(data.map((row) => row[columnIndex]));
}

function toTable(columnNames: string[], data: AcceptableType[][]): Table {
  const fields = columnNames.map((columnName, columnIndex) => {
    const type = columnType(data, columnIndex);
    return new Field(columnName, type);
  });

  const struct = new Struct(fields);
  const builder = Builder.new({ type: struct });
  for (const row of data) {
    const rec: Record<string, AcceptableType> = {};
    columnNames.forEach((columnName, columnIndex) => {
      rec[columnName] = row[columnIndex];
    });
    builder.append(rec);
  }
  builder.finish();
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  return Table.new(
    columnNames.map((_columnName, columnIndex) => column(data, columnIndex)),
    columnNames
  );
}

export function csv(source: string): Promise<Table> {
  return new Promise((resolve, reject) => {
    let columnNames: string[];
    const data: AcceptableType[][] = [];
    const parser = parseCSV({ cast });
    let isDone = false;
    let hadFirstRow = false;
    parser.on('readable', () => {
      let row: AcceptableType[];
      while ((row = parser.read())) {
        if (!isDone) {
          if (!hadFirstRow) {
            columnNames = row.map((value) => value.toString());
            hadFirstRow = true;
          } else {
            data.push(row);
          }
        }
      }
    });
    parser.once('end', () => {
      isDone = true;
      resolve(toTable(columnNames, data));
    });
    parser.once('error', reject);
    parser.end(source);
  });
}

export async function resolveCsv(
  bodyStream: AsyncIterable<ArrayBuffer>
): Promise<DataTable> {
  const body = Buffer.from(await bufferBody(bodyStream)).toString('utf-8');
  return csv(body);
}
