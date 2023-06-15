import { insertLiveConnection } from '@decipad/editor-components';
import { MyEditor, useTEditorRef } from '@decipad/editor-types';
import { insertImageBelow } from '@decipad/editor-utils';
import { useComputer, useFileUploadStore } from '@decipad/react-contexts';
import { Dialog, UploadFileModal } from '@decipad/ui';
import { getDefined, noop } from '@decipad/utils';
import { getStartPoint } from '@udecode/plate';
import axios from 'axios';
import { FC, useCallback } from 'react';
import { Path } from 'slate';

export const UploadFile: FC = () => {
  const computer = useComputer();
  const { dialogOpen, fileType, setDialogOpen, resetStore } =
    useFileUploadStore();

  const insertFunctionForFileType = useCallback(
    (editor: MyEditor, path: Path, url: string) => {
      switch (fileType) {
        case 'image':
          return insertImageBelow(editor, path, url);
        case 'data':
          return insertLiveConnection({ computer, editor, url });
        default:
          // not implemented yet
          return noop;
      }
    },
    [computer, fileType]
  );

  const arcEndpoint = useCallback((id: string) => `/api/pads/${id}/images`, []);

  const editor = useTEditorRef();

  const insertByUrl = useCallback(
    (fileUrl: string): void => {
      let path;
      const selection = getDefined(editor.selection);

      if (selection == null) {
        const point = getStartPoint(editor, [editor.children.length - 1]);
        path = point.path;
      } else {
        path = selection.anchor.path.slice(0, 1);
      }

      insertFunctionForFileType(editor, path, fileUrl);
    },
    [editor, insertFunctionForFileType]
  );

  const insertFromComputer = useCallback(
    async (file: File) => {
      const targetURL = arcEndpoint(editor?.id as string);
      const response = await axios.post(targetURL, file);
      const url = response.data;

      insertByUrl(url);
    },
    [arcEndpoint, editor?.id, insertByUrl]
  );

  const uploadFile = useCallback(
    (fileInfo: any, uploadType: string) => {
      switch (fileType) {
        case 'image': {
          if (uploadType === 'embed') {
            insertByUrl(fileInfo);
          } else {
            insertFromComputer(fileInfo);
          }
          break;
        }
        case 'data': {
          if (uploadType === 'embed') {
            // should not be live connection
            // just insert normal table
            insertByUrl(fileInfo);
          } else {
            throw new Error('not implemented yet');
          }
          break;
        }
        default: {
          // not implemented yet
          throw new Error('not implemented yet');
        }
      }
      resetStore();
    },
    [fileType, insertByUrl, resetStore, insertFromComputer]
  );

  return (
    <>
      {dialogOpen && (
        <Dialog open={dialogOpen} setOpen={setDialogOpen}>
          <UploadFileModal
            fileType={fileType}
            onCancel={resetStore}
            onUpload={uploadFile}
          />
        </Dialog>
      )}
    </>
  );
};
