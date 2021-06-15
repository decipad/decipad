import parse from 'csv-parse';
import { TabularData } from './TabularData';
import { Type } from '../type';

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
    const parser = parse({
      cast: true,
      cast_date: true,
    });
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

export function typeFromValue(value: any): Type {
  if (value instanceof Date) {
    // TODO: infer specificity from date?
    const specificity = 'time';
    return Type.buildDate(specificity);
  }
  switch (typeof value) {
    case 'number': {
      return Type.Number;
    }
    case 'string': {
      return Type.String;
    }
    default: {
      throw new Error('Cannot deal with data of type ' + typeof value);
    }
  }
}
