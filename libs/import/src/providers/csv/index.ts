import { request } from '../../http/request';
import {
  parse,
  array,
  boolean,
  number,
  object,
  string,
  union,
  InferOutput,
} from 'valibot';
import type { Provider } from '../types';

// eslint-disable-next-line import/no-relative-packages, camelcase
import { parse_csv } from '../../../../compute-backend-js/src/wasm/compute_backend';
import { buildResult } from '@decipad/remote-computer';
import { SerializedType } from '@decipad/language-interfaces';
import DeciNumber, { N } from '@decipad/number';

const parseCsvValidator = object({
  column_names: array(string()),
  column_values: array(
    union([array(string()), array(boolean()), array(number())])
  ),
});

function getTypedColumn(
  column: InferOutput<typeof parseCsvValidator>['column_values'][number]
): Array<string> | Array<boolean> | Array<DeciNumber> {
  if (column.length === 0) {
    throw new Error('cannot operate on empty columns. TODO');
  }

  const firstItem = column[0];
  if (typeof firstItem === 'number') {
    return column.map((v) => N(v));
  }

  return column as Array<string> | Array<boolean>;
}

function getColumnTypes(
  column: InferOutput<typeof parseCsvValidator>['column_values'][number]
): SerializedType {
  if (column.length === 0) {
    throw new Error('cannot operate on empty columns. TODO');
  }

  switch (typeof column[0]) {
    case 'string':
      return {
        kind: 'string',
      };
    case 'boolean':
      return {
        kind: 'boolean',
      };
    default:
      return {
        kind: 'number',
      };
  }
}

export const csv: Provider = {
  name: 'csv',
  matchUrl: () => true, // not used
  async import(params) {
    if (params.provider !== 'csv') {
      throw new Error('Should only have CSV provider here');
    }

    const response = await request(params.url, false, params);
    const textBody = response.body;
    if (typeof textBody !== 'string') {
      throw new Error('Expected string body');
    }

    const rawCsv = parse_csv(textBody);
    const parsedCsv = parse(parseCsvValidator, rawCsv);

    const tableResult = buildResult(
      {
        kind: 'table',
        indexName: parsedCsv.column_names[0],
        columnNames: parsedCsv.column_names,
        columnTypes: parsedCsv.column_values.map(getColumnTypes),
      },
      parsedCsv.column_values.map(getTypedColumn)
    );

    return [
      {
        result: tableResult,
        rawResult: textBody,
        loading: false,
      },
    ];
  },
};
