import { insertLiveConnection } from '@decipad/editor-components';
import { MyEditor, useTEditorRef } from '@decipad/editor-types';
import { useComputer, useLinkNotionStore } from '@decipad/react-contexts';
import { Dialog, LinkNotionModal } from '@decipad/ui';
import { getStartPoint } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { Path } from 'slate';
import { filterNotionQuery } from '@decipad/editor-integrations';
import { useGetNotionQuery } from '@decipad/graphql-client';
import { importFromNotion, importFromUnknownJson } from '@decipad/import';

export const LinkNotion: FC = () => {
  const computer = useComputer();
  const { dialogOpen, setNotionDialogOpen, resetNotionStore } =
    useLinkNotionStore();

  const editor: MyEditor = useTEditorRef();

  // const [query] = useGetNotionQuery({
  //   variables: {
  //     notebookId: editor.id,
  //     url: 'https://www.notion.so/d3997d34a95b49e29036a131c432edc6?v=01887cdd7d9140a98b548245cfec7220&pvs=4', // Might want to switch to a default value generic table
  //   },
  // });

  // const filteredNotionQuery = filterNotionQuery(query.data!.getNotion);

  // console.log(
  // importFromUnknownJson(
  //   importFromNotion(computer, JSON.stringify(filteredNotionQuery), {}),
  //   {}
  // )
  // );

  const insertFunctionForFileType = useCallback(
    async (path: Path, url: string) => {
      return insertLiveConnection({
        computer,
        editor,
        url,
        path,
        source: 'notion',
      });
    },
    []
  );

  const insertByUrl = useCallback(
    (fileUrl: string): void => {
      const { selection } = editor;
      const point =
        selection?.anchor ??
        getStartPoint(editor, [editor.children.length - 1]);
      const path = point.path.slice(0, 1);

      insertFunctionForFileType(path, fileUrl);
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
