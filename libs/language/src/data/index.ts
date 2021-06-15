import parseCSV, { Options as ParseCSVOptions } from 'csv-parse';
import { TabularData } from './TabularData';

export async function resolve(
  url: string,
  contentType: string | undefined | null,
  maxRows = Infinity
): Promise<TabularData> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Error getting ${url}. Response was ${
        response.status
      }: ${await response.text()}`
    );
  }
  if (!contentType) {
    contentType = response.headers.get('Content-Type');
  }
  return await resolveForContentType(
    response,
    contentType || 'text/csv',
    maxRows
  );
}

async function resolveForContentType(
  response: Response,
  contentType: string,
  maxRows: number
): Promise<TabularData> {
  switch (contentType) {
    case 'text/csv': {
      return await resolveCSV(response, maxRows);
    }
    default: {
      throw new Error("don't know how to handle content type " + contentType);
    }
  }
}

async function resolveCSV(
  response: Response,
  maxRows: number
): Promise<TabularData> {
  return new Promise((resolve, reject) => {
    const data = new TabularData();
    const options: ParseCSVOptions = {
      cast: true,
      cast_date: (d: string): Date => {
        let n = Date.parse(d + 'Z');
        if (isNaN(n)) {
          n = Date.parse(d);
        }
        if (!isNaN(n)) {
          return new Date(n);
        }
        return d as any as Date;
      },
    };
    const parser = parseCSV(options);
    let isDone = false;
    let hadFirstRow = false;
    parser.on('readable', () => {
      let row: any[];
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
      isDone = true;
      resolve(data);
    });
    parser.once('error', reject);

    // TODO: stream the content into the parser
    // and cancel the response stream once we get enough rows.
    response
      .text()
      .then((content) => {
        parser.write(content);
        parser.end();
      })
      .catch(reject);
  });
}
