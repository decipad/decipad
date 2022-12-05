import Airtable from 'airtable';
import { getDefined } from '@decipad/utils';
import { Import, ImportResult } from '../../types';
import { getAirtableDataFromURL } from './getAirtableDataFromURL';
import { allRows } from './allRows';

export const importAirtable: Import = async (
  computer,
  keyProvider,
  importURL
): Promise<ImportResult[]> => {
  const table = getAirtableDataFromURL(importURL);

  const key = getDefined(
    await keyProvider.getKey('airtable'),
    'need authenticated key to import from Airtable'
  );

  const airtable = new Airtable({ apiKey: key.token });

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
