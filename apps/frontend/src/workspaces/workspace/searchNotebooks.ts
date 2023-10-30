import { MyValue } from '@decipad/editor-types';
import { PageInput } from '@decipad/graphql-client';
import { toSlateDoc } from '@decipad/slate-yjs';
import Fuse from 'fuse.js';
import { useEffect, useMemo, useState } from 'react';
import { gql, useClient, useQuery } from 'urql';
import { Doc, applyUpdate, logUpdate } from 'yjs';
import { verbalizeDoc } from '@decipad/doc-verbalizer';

const NotebookStateQuery = gql`
  query NotebookStateQuery($page: PageInput!) {
    workspaces {
      pads(page: $page) {
        items {
          id
          initialState
        }
      }
    }
  }
`;

type GetNotebookStateQuery = { __typename?: 'Query'; page: PageInput };
type GetNotebookStateQueryReturn = {
  workspaces: Array<{
    pads: { items: Array<{ id: string; initialState: string }> };
  }>;
};

export function useNotebookStates() {
  const client = useClient();
  const [fuse, setFuse] = useState(new Fuse([]));

  useEffect(() => {
    async function fetchItems() {
      const res = await client
        .query<GetNotebookStateQueryReturn, GetNotebookStateQuery>(
          NotebookStateQuery,
          {
            page: {
              maxItems: 1000,
            },
          }
        )
        .toPromise();
      if (res.data) {
        const verbalized = [];
        for (const w of res.data.workspaces) {
          for (const pad of w.pads.items) {
            const doc = new Doc();
            applyUpdate(doc, Buffer.from(pad.initialState, 'base64'));
            // @ts-ignore
            const x = verbalizeDoc({ children: toSlateDoc(doc.getArray()) });
            verbalized.push(...x.verbalized);
          }
        }
        console.log(verbalized);
        setFuse(new Fuse(verbalized, { keys: ['verbalized'] }));
      }
    }
    fetchItems();
  }, [client]);

  window.mySearch = (item: string) => {
    return fuse.search(item);
  };
}
