import { ChangeEvent, FC, useRef } from 'react';
import { css } from '@emotion/react';
import {
  useAttachFileToWorkspaceMutation,
  useGetCreateAttachmentFormWorkspaceMutation,
} from '@decipad/graphql-client';
import axios from 'axios';

export const CSVUploads: FC<{ workspaceId: string }> = ({ workspaceId }) => {
  const fileUploadInputRef = useRef<HTMLInputElement>(null);

  const [, getCreateAttachmentFormWorkspace] =
    useGetCreateAttachmentFormWorkspaceMutation();
  const [, attachFileToWorkspace] = useAttachFileToWorkspaceMutation();

  const onChangeAttach = async (
    e: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    if (e.target.files == null || e.target.files.length === 0) {
      throw new Error('No files were selected');
    }

    const file = e.target.files[0];

    const form = await getCreateAttachmentFormWorkspace({
      workspaceId,

      fileName: file.name,
      fileType: file.type,
    });

    if (form.data?.getCreateAttachmentFormWorkspace == null) {
      throw new Error('Could not get createAttachmentForm');
    }

    const attachForm = form.data.getCreateAttachmentFormWorkspace;

    const formData = new FormData();
    for (const { key, value } of attachForm.fields) {
      formData.set(key, value);
    }
    formData.set('file', file);

    const res = await axios.post(attachForm.url, formData, {
      onUploadProgress: (uploadProgress) => {
        // TODO
        // setProgress((uploadProgress.loaded / uploadProgress.total!) * 100);
      },
    });

    if (res.status >= 400) {
      throw new Error('Could not upload the file.');
    }

    const attachRes = await attachFileToWorkspace({
      handle: attachForm.handle,
    });

    if (attachRes.data?.attachFileToWorkspace == null) {
      throw new Error('Could not attach file to pad.');
    }
  };

  return (
    <div>
      <input
        ref={fileUploadInputRef}
        css={hidden}
        type="file"
        onChange={onChangeAttach}
      />
      <div onClick={() => fileUploadInputRef.current?.click()}>Upload CSV</div>
    </div>
  );
};

const hidden = css({
  display: 'none',
});
