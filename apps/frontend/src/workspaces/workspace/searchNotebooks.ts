/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
import { PageInput } from '@decipad/graphql-client';
import { toSlateDoc } from '@decipad/slate-yjs';
import Fuse from 'fuse.js';
import { useEffect, useState } from 'react';
import { gql, useClient } from 'urql';
import { Doc, applyUpdate } from 'yjs';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { Computer } from '@decipad/computer';
import {
  NotebookValue,
  RootDocument,
  TabElement,
  createTPlateEditor,
} from '@decipad/editor-types';
import { program } from 'libs/computer/src/testUtils';
import { editorToProgram } from '@decipad/editor-language-elements';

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
  const [computerMap] = useState(new Map<string, Computer>());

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
            verbalized.push(
              ...x.verbalized.map((v) => ({
                ...v,
                docId: pad.id,
                wholeDoc: x.document,
              }))
            );
          }
        }
        setFuse(new Fuse(verbalized, { keys: ['verbalized'] }));
      }
    }
    fetchItems();
  }, [client]);

  window.mySearch = (item: string) => {
    return fuse.search(item);
  };

  window.getResult = async (search: string, _index?: number) => {
    const index = _index ?? 0;
    const computer = new Computer();
    const searchResults = fuse.search(search);
    if (searchResults.length === 0) {
      console.log('no results');
      return;
    }

    const doc: RootDocument = searchResults[index].item.wholeDoc;
    const tabs = doc.children.slice(1) as Array<TabElement>;
    const updates = [];

    for (const t of tabs) {
      const editor = createTPlateEditor();
      editor.children = t.children;

      const programUpdates = await editorToProgram(
        editor,
        editor.children,
        computer
      );
      updates.push(...programUpdates);
    }

    computer.pushCompute({
      program: updates,
    });

    computerMap.set(searchResults[index].item.docId, computer);

    setTimeout(() => {
      console.log(computer.results$.get());
    }, 1000);
  };
}
