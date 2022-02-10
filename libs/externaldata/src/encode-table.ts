import { Table } from '@apache-arrow/ts';

export function encodeTable(table: Table): string {
  return Buffer.from(table.serialize()).toString('base64');
}
