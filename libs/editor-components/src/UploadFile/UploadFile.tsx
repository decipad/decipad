import { FC, useCallback } from 'react';
import axios from 'axios';
import { Dialog, UploadFileModal } from '@decipad/ui';
import { useFileUploadStore } from '@decipad/react-contexts';
import { useTEditorRef } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { insertImageBelow, requirePathBelowBlock } from '@decipad/editor-utils';

export const UploadFile: FC = () => {
  const { dialogOpen, fileType, setDialogOpen, resetStore } =
    useFileUploadStore();

  const editor = useTEditorRef();

  const insertImageByUrl = useCallback(
    (imageUrl: string): void => {
      const selection = getDefined(editor.selection);
      if (selection == null) {
        return;
      }
      const path = requirePathBelowBlock(editor, selection.anchor.path);

      insertImageBelow(editor, path, imageUrl);
    },
    [editor]
  );

  const insertImageFromComputer = useCallback(
    async (file: File) => {
      const targetURL = `/api/pads/${editor?.id}/images`;
      const response = await axios.post(targetURL, file);
      const url = response.data;

      insertImageByUrl(url);
    },
    [insertImageByUrl, editor?.id]
  );

  const uploadFile = useCallback(
    (fileInfo: any, uploadType: string) => {
      switch (fileType) {
        case 'image': {
          if (uploadType === 'embed') {
            insertImageByUrl(fileInfo);
          } else {
            insertImageFromComputer(fileInfo);
          }
          break;
        }
        default: {
          // TODO: support other file types
          break;
        }
      }
      resetStore();
    },
    [fileType, insertImageByUrl, resetStore, insertImageFromComputer]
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
