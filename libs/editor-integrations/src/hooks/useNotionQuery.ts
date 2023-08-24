import {
  GetNotionDocument,
  GetNotionQuery,
  GetNotionQueryVariables,
} from '@decipad/graphql-client';
import { useClient } from 'urql';

export function useNotionQuery(notebookId: string, notionDatabaseUrl: string) {
  const client = useClient();

  function execute() {
    return client.query<GetNotionQuery, GetNotionQueryVariables>(
      GetNotionDocument,
      {
        notebookId,
        url: notionDatabaseUrl,
      }
    );
  }

  return execute;
}
