import { insertLiveConnection } from '@decipad/editor-components';
import { MyEditor, useTEditorRef } from '@decipad/editor-types';
import { useComputer, useLinkNotionStore } from '@decipad/react-contexts';
import { Dialog, LinkNotionModal } from '@decipad/ui';
import { getStartPoint } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { Path } from 'slate';
import { filterNotionQuery } from '@decipad/editor-integrations';
import { BackendUrl } from '../../utils/src';
import { useGetNotionQuery } from '../../graphql-client/src';

export const LinkNotion: FC = () => {
  const computer = useComputer();
  const { dialogOpen, setNotionDialogOpen, resetNotionStore } =
    useLinkNotionStore();

  const [query, getNotionQuery] = useGetNotionQuery({
    variables: {
      notebookId: '123123',
      url: 'https://www.notion.so/d3997d34a95b49e29036a131c432edc6?v=01887cdd7d9140a98b548245cfec7220&pvs=4',
    },
  });
  // const queryValue = query;
  // console.log(query.data);

  const insertFunctionForFileType = useCallback(
    async (editor: MyEditor, path: Path, url: string) => {
      const notebookId = await fetch(BackendUrl.fetchProxy(editor.id));
      getNotionQuery({ variables: { notebookId, url } });
      const filteredNotionQuery = filterNotionQuery(query.data!.getNotion);
      console.log(filteredNotionQuery);
      // return insertLiveConnection({
      //   computer,
      //   editor,
      //   url,
      //   path,
      //   source: 'notion',
      // });
    },
    [getNotionQuery, query.data]
  );

  const editor = useTEditorRef();

  const insertByUrl = useCallback(
    (fileUrl: string): void => {
      const { selection } = editor;
      const point =
        selection?.anchor ??
        getStartPoint(editor, [editor.children.length - 1]);
      const path = point.path.slice(0, 1);

      insertFunctionForFileType(editor, path, fileUrl);
    },
    [editor, insertFunctionForFileType]
  );

  const linkNotionDatabase = useCallback(
    (fileInfo: File | string) => {
      insertByUrl(fileInfo as string);
      resetNotionStore();
    },
    [resetNotionStore, insertByUrl]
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
