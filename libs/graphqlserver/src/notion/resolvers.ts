import { resource } from '@decipad/backend-resources';
import { Client } from '@notionhq/client';
import { GraphqlContext } from '../../../backendtypes/src';
import { thirdParty } from '../../../backend-config/src';

const notebooks = resource('notebook');

const notion = new Client({
  auth: thirdParty().notion.apiKey,
});

const resolvers = {
  Query: {
    async getNotion(
      _: unknown,
      { url, notebookId }: { url: string; notebookId: string }, // { url, notebookId }: { url: string; notebookId: string },
      context: GraphqlContext
    ): Promise<string> {
      // The database ID comes from the 32-character ID between
      // the last slash and the first URL argument
      const databaseId = url.split('/').at(-1)?.split('?').at(0);
      const queryData = await notion.databases.query({
        database_id: `${databaseId}`,
      });
      return JSON.stringify(queryData.results);

      // await notebooks.expectAuthorizedForGraphql({
      //   context,
      //   recordId: notebookId,
      //   minimumPermissionType: 'READ',
      // });
    },
  },
};

export default resolvers;
