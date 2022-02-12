import { Table, tableToIPC } from '@apache-arrow/ts';

export function encodeTable(table: Table): string {
  return Buffer.from(tableToIPC(table)).toString('base64');
}
