import { ChangeEvent, FC, useRef, useState } from 'react';
import { css } from '@emotion/react';
import {
  useAttachFileToWorkspaceMutation,
  useGetCreateAttachmentFormWorkspaceMutation,
} from '@decipad/graphql-client';
import axios from 'axios';
import { Progress } from '../../shared';
import { useResourceUsage } from '@decipad/react-contexts';

const ONE_MEGABYTE = 1_000_000;

export const CSVUploads: FC<{
  workspaceId: string;
  afterUpload?: (_: string) => void;
}> = ({ workspaceId, afterUpload = () => {} }) => {
  const fileUploadInputRef = useRef<HTMLInputElement>(null);

  const [, getCreateAttachmentFormWorkspace] =
    useGetCreateAttachmentFormWorkspaceMutation();
  const [, attachFileToWorkspace] = useAttachFileToWorkspaceMutation();

  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [complete, setComplete] = useState(false);
  const [fileName, setFileName] = useState<string | undefined>(undefined);

  const { storage } = useResourceUsage();

  const onChangeAttach = async (
    e: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    setComplete(false);
    setFileName(undefined);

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
        setProgress((uploadProgress.loaded / uploadProgress.total!) * 100);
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

    storage.incrementUsageBy(file.size / ONE_MEGABYTE);

    setProgress(undefined);
    setComplete(true);
    setFileName(file.name);

    afterUpload(attachRes.data.attachFileToWorkspace.url);
  };

  return (
    <div css={styles}>
      <input ref={fileUploadInputRef} type="file" onChange={onChangeAttach} />
      <div onClick={() => fileUploadInputRef.current?.click()}>Upload CSV</div>
      {progress != null && <Progress progress={progress} />}
      {complete && <p>File uploaded successfully!</p>}
      {fileName != null && <p>File Name: {fileName}</p>}
    </div>
  );
};

const styles = css({
  width: '100%',
  display: 'flex',

  input: {
    display: 'none',
  },
});
