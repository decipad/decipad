import parse from 'csv-parse';
import { TabularData } from './TabularData';

export async function resolve(url: string, contentType: string | undefined | null, maxRows = Infinity): Promise<TabularData> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error( `Error getting ${url}. Response was ${response.status}: ${await response.text()}`);
  }
  if (!contentType) {
    contentType = response.headers.get('Content-Type');
  }
  return await resolveForContentType(response, contentType || 'text/csv', maxRows);
}

async function resolveForContentType(response: Response, contentType: string, maxRows: number): Promise<TabularData> {
  switch(contentType) {
    case 'text/csv': {
      return await resolveCSV(response, maxRows);
    }
    default: {
      throw new Error('don\'t know how to handle content type ' + contentType);
    }
  }
}

async function resolveCSV(response: Response, maxRows: number): Promise<TabularData> {
  return new Promise((resolve, reject) => {
    const data = new TabularData();
    const parser = parse({
      cast: true,
      cast_date: true,
    });
    let isDone = false;
    let hadFirstRow = false;
    parser.on('readable', () => {
      if (!isDone) {
        const row = parser.read();
        if (!hadFirstRow) {
          data.setColumnNames(row);
        } else {
          data.addRow(row);
          if (data.size >= maxRows) {
            isDone = true;
            resolve(data);
          }
        }
      }
    });
    parser.once('end', () => {
      resolve(data);
    });
    parser.once('error', reject);

    const reader = response.body!.getReader();
    read();

    function read() {
      reader.read()
        .then(({ done, value }) => {
          if (done) {
            isDone = true;
            parser.end();
          } else if (!isDone) {
            parser.write(value);
            read();
          } else {
            reader.cancel();
          }
        })
        .catch(reject);
    }
  });
}
