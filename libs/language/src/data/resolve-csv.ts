import parseCSV from 'csv-parse';
import { TabularData } from './TabularData';
import { cast } from './cast';

export async function resolveCsv(
  response: AsyncIterable<ArrayBuffer>,
  maxRows: number
): Promise<TabularData> {
  return new Promise((resolve, reject) => {
    const data = new TabularData();
    const parser = parseCSV({ cast });
    let parserEnded = false;
    let isDone = false;
    let hadFirstRow = false;
    parser.on('readable', () => {
      let row: string[];
      while ((row = parser.read())) {
        if (!isDone) {
          if (!hadFirstRow) {
            data.setColumnNames(row);
            hadFirstRow = true;
          } else {
            data.addRow(row);
            if (data.length >= maxRows) {
              isDone = true;
              resolve(data);
            }
          }
        }
      }
    });
    parser.once('end', () => {
      parserEnded = true;
      isDone = true;
      resolve(data);
    });
    parser.once('error', reject);

    (async () => {
      try {
        for await (const content of response) {
          parser.write(content);
          if (isDone) {
            parserEnded = true;
            parser.end();
          }
        }
      } catch (err) {
        reject(err);
      } finally {
        if (!parserEnded) {
          parser.end();
        }
      }
    })();
  });
}
