import { insertLiveConnection } from '@decipad/editor-components';
import { MyEditor, useTEditorRef } from '@decipad/editor-types';
import { useComputer, useLinkNotionStore } from '@decipad/react-contexts';
import { Dialog, LinkNotionModal } from '@decipad/ui';
import { getStartPoint } from '@udecode/plate';
import { FC, useCallback } from 'react';
import { Path } from 'slate';

export const LinkNotion: FC = () => {
  const computer = useComputer();
  const { dialogOpen, setNotionDialogOpen, resetNotionStore } =
    useLinkNotionStore();

  const insertFunctionForFileType = useCallback(
    (editor: MyEditor, path: Path, url: string) => {
      return insertLiveConnection({
        computer,
        editor,
        url,
        path,
        source: 'notion',
      });
    },
    [computer]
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
