import {
  ELEMENT_INTEGRATION,
  IntegrationTypes,
  useTEditorRef,
} from '@decipad/editor-types';
import { useLinkNotionStore } from '@decipad/react-contexts';
import { Dialog, LinkNotionModal } from '@decipad/ui';
import { findNodePath, insertNodes } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { filterNotionQuery } from '@decipad/editor-integrations';
import {
  GetNotionDocument,
  GetNotionQuery,
  GetNotionQueryVariables,
  createClient,
} from '@decipad/graphql-client';
import { nanoid } from 'nanoid';
import { getDefined } from '../../utils/src';

export const LinkNotion: FC = () => {
  // GraphQL client
  const client = createClient();

  const { dialogOpen, setNotionDialogOpen, resetNotionStore } =
    useLinkNotionStore();

  const editor = useTEditorRef();
  const linkNotionDatabase = useCallback(
    async (fileInfo: string) => {
      const query = await client
        .query<GetNotionQuery, GetNotionQueryVariables>(GetNotionDocument, {
          notebookId: editor.id,
          url: fileInfo,
        })
        .toPromise();

      getDefined(query, 'expected response data');

      const filteredNotionQuery = filterNotionQuery(query.data!.getNotion);

      const notionIntegration: IntegrationTypes.NotionBlockIntegration = {
        type: 'notion',
        notionUrl: fileInfo,
        latestResult: JSON.stringify(filteredNotionQuery),
        timeOfLastRun: null,
      };

      const integration: IntegrationTypes.IntegrationBlock = {
        type: ELEMENT_INTEGRATION,
        children: [{ text: 'NotionIntegration' }],
        typeMappings: [],
        integrationType: notionIntegration,
        id: nanoid(),
      };

      // insertNodes(editor, integration, { at: [1] });

      insertNodes(editor, integration, {
        at: findNodePath(editor, integration),
      });

      resetNotionStore();
    },
    [client, editor, resetNotionStore]
  );

  return (
    <>
      {dialogOpen && (
        <Dialog open={dialogOpen} setOpen={setNotionDialogOpen}>
          <LinkNotionModal
            onCancel={resetNotionStore}
            onLink={linkNotionDatabase}
          />
        </Dialog>
      )}
    </>
  );
};
