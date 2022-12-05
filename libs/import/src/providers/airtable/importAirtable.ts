import { Computer } from '@decipad/computer';
import Airtable from 'airtable';
import { ImportResult } from '../../types';
import { getAirtableDataFromURL } from './getAirtableDataFromURL';
import { allRows } from './allRows';

export const importAirtable = async (
  computer: Computer,
  importURL: URL
): Promise<ImportResult[]> => {
  const table = getAirtableDataFromURL(importURL);

  const airtable = new Airtable();
  return [
    {
      result: await allRows(computer, airtable, table),
      meta: {
        importedAt: new Date(),
        sourceUrl: importURL,
        title: table.tableId,
      },
    },
  ];
};
