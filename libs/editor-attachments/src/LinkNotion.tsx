import {
  ELEMENT_INTEGRATION,
  IntegrationTypes,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer, useLinkNotionStore } from '@decipad/react-contexts';
import { Dialog, LinkNotionModal } from '@decipad/ui';
import { insertNodes } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { filterNotionQuery } from '@decipad/editor-integrations';
import {
  GetNotionDocument,
  GetNotionQuery,
  GetNotionQueryVariables,
  createClient,
  useGetNotionQuery,
} from '@decipad/graphql-client';
import { nanoid } from 'nanoid';
import { getDefined } from '../../utils/src';

export const LinkNotion: FC = () => {
  const client = createClient();
  const computer = useComputer();
  const { dialogOpen, setNotionDialogOpen, resetNotionStore } =
    useLinkNotionStore();

  const editor = useTEditorRef();

  // const [query, refetch] = useGetNotionQuery({
  //   variables: {
  //     notebookId: editor.id,
  //     url: 'https://www.notion.so/d3997d34a95b49e29036a131c432edc6?v=01887cdd7d9140a98b548245cfec7220&pvs=4', // Might want to switch to a default value generic table
  //   },
  // });

  // const filteredNotionQuery = filterNotionQuery(query.data!.getNotion);

  // console.log(
  //   importFromUnknownJson(
  //     importFromNotion(JSON.stringify(filteredNotionQuery)),
  //     {}
  //   )
  // );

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
        children: [{ text: 'hello, world' }],
        typeMappings: [],
        integrationType: notionIntegration,
        id: nanoid(),
      };

      insertNodes(editor, integration, { at: [1] });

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
