import {
  GetNotionDocument,
  GetNotionQuery,
  GetNotionQueryVariables,
  createClient,
} from '@decipad/graphql-client';
import { ImportParams } from '../../import';
import { ImportResult } from '../../types';
import { getDefined } from '../../../../utils/src';
import { importFromUnknownJson } from '../../importFromUnknownJson';
import { importFromNotion } from '../../importFromNotion';
import { filterNotionQuery } from './parseNotionQuery';

export const importNotion = async (
  props: ImportParams
): Promise<ImportResult[]> => {
  const client = createClient();

  if (!props.editorId) {
    throw new Error('editorId is required for this provider');
  }

  const query = await client
    .query<GetNotionQuery, GetNotionQueryVariables>(GetNotionDocument, {
      notebookId: props.editorId,
      url: props.url.toString(),
    })
    .toPromise();

  getDefined(query, 'expected response data');

  const filteredQuery = filterNotionQuery(query.data?.getNotion);

  const materializedTable = importFromUnknownJson(
    importFromNotion(filteredQuery),
    {}
  );

  return [
    {
      result: materializedTable,
      loading: false,
    },
  ];
};
