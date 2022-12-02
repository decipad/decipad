import Airtable from 'airtable';
import invariant from 'tiny-invariant';
import { Result } from '@decipad/language';
import { Computer } from '@decipad/computer';
import { errorResult } from '../../utils/errorResult';
import { AirtableRequestData } from './getAirtableDataFromURL';
import { FieldValue } from './types';
import { inferAirTable } from './inferAirTable';

export const allRows = async (
  computer: Computer,
  airtable: Airtable,
  { appId, tableId, viewId }: AirtableRequestData
): Promise<Result.Result> => {
  return new Promise((resolve) => {
    const fieldNames: string[] = [];
    const columns: FieldValue[][] = [];

    airtable
      .base(appId)
      .table(tableId)
      .select({
        view: viewId,
      })
      .eachPage((records, processNext) => {
        for (const rec of records) {
          for (const [fieldName, fieldValue] of Object.entries(rec.fields)) {
            if (fieldNames.indexOf(fieldName) < 0) {
              fieldNames.push(fieldName);
            }
            const columnIndex = fieldNames.indexOf(fieldName);
            invariant(columnIndex > 0);
            const column = columns[columnIndex];
            if (!column) {
              columns[columnIndex] = [fieldValue];
            } else {
              column.push(fieldValue);
            }
          }
        }
        processNext();
      })
      .then(() => resolve(inferAirTable(computer, fieldNames, columns)))
      .catch((err) => resolve(errorResult((err as Error).message).result));
  });
};
