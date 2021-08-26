import { resolve } from '.';
import { resolveCsv } from './resolve-csv';
import { zip } from '../utils';
import { DataTable } from './DataTable';

async function* streamAscii(result: string) {
  const bufferSize = 5;
  for (let char = 0; char < result.length; char += bufferSize) {
    const bufferStr = result.slice(char, char + bufferSize).split('');
    yield new Uint8Array(bufferStr.map((c) => c.charCodeAt(0)));
  }
}

it('throws for unknown content types', async () => {
  await expect(
    resolve({
      url: '',
      fetch: async () => ({
        result: streamAscii('bad content type'),
        contentType: 'application/bad',
      }),
    })
  ).rejects.toMatchInlineSnapshot(
    `[Error: don't know how to handle content type application/bad]`
  );
});

describe('resolveCsv', () => {
  const simplifyTable = (table: DataTable) => {
    const columnNames: string[] = [];
    const columnValues: unknown[] = [];
    for (let colIndex = 0; colIndex < table.numCols; colIndex += 1) {
      const column = table.getColumnAt(colIndex);
      if (column) {
        columnNames.push(column.name);
        columnValues.push(column.data);
      }
    }
    return Object.fromEntries(zip(columnNames, columnValues));
  };

  it('can resolve CSVs', async () => {
    expect(simplifyTable(await resolveCsv(streamAscii('col1,col2\n123,hello'))))
      .toMatchInlineSnapshot(`
      Object {
        "col1": Array [
          123,
        ],
        "col2": Array [
          "hello",
        ],
      }
    `);
  });

  it('can limit the amount of rows', async () => {
    expect(
      (
        await resolveCsv(
          streamAscii('col1,col2\n123,hello\n456,hello2\n999,ohnooes')
        )
      ).length
    ).toEqual(2);
  });
});
