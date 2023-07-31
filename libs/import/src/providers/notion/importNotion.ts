// import { filterNotionQuery } from '@decipad/editor-integrations';
// import {
//   GetNotionDocument,
//   GetNotionQuery,
//   GetNotionQueryVariables,
//   createClient,
// } from '@decipad/graphql-client';
// import { getDefined } from '@decipad/utils';
// import { ImportResult } from '../../types';
// import { importFromUnknownJson } from '../../importFromUnknownJson';
// import { importFromNotion } from '../../importFromNotion';
// import { ImportParams } from '../../import';

// TODO: FIX CIRCULAR DEPENDENCY
// import { filterNotionQuery } from '@decipad/editor-integrations/';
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

export const importNotionFromGraphQl = async (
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
    importFromNotion(JSON.stringify(filteredQuery)),
    {}
  );

  const importResult = {
    result: materializedTable,
    loading: false,
  };
  return [importResult];
};
