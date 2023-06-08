import { FC } from 'react';
import { Dialog, UploadFileModal } from '@decipad/ui';
import { useFileUploadStore } from '@decipad/react-contexts';

export const UploadFile: FC = () => {
  const { dialogOpen, fileType, setDialogOpen, resetStore } =
    useFileUploadStore();

  return (
    <>
      {dialogOpen && (
        <Dialog open={dialogOpen} setOpen={setDialogOpen}>
          <UploadFileModal
            fileType={fileType}
            onCancel={resetStore}
            onUpload={(file) => {
              console.log('File: ', file);
            }}
          />
        </Dialog>
      )}
    </>
  );
};
