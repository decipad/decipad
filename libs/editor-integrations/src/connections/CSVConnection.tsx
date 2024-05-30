/* eslint-disable no-console */
import { ChangeEvent, useState, type FC, useRef } from 'react';
import { ConnectionProps } from './types';
import {
  useAttachFileToNotebookMutation,
  useGetCreateAttachmentFormMutation,
} from '@decipad/graphql-client';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import axios from 'axios';
import { URLRunner } from '../runners';
import { Button, Progress } from '@decipad/ui';
import { useResourceUsage } from '@decipad/react-contexts';

export const CSVConnection: FC<ConnectionProps> = (props) => {
  const [, getCreateAttachmentForm] = useGetCreateAttachmentFormMutation();
  const [, attachFileToNotebook] = useAttachFileToNotebookMutation();

  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [complete, setComplete] = useState(false);

  const fileUploadInputRef = useRef<HTMLInputElement>(null);

  const { storage } = useResourceUsage();

  async function attachFile(file: File) {
    setComplete(false);
    setProgress(undefined);

    const { runner } = props;
    if (!(runner instanceof URLRunner)) {
      throw new Error('Need url runner');
    }

    const form = await getCreateAttachmentForm({
      notebookId: props.notebookId,
      fileName: file.name,
      fileType: file.type,
    });

    if (form.data?.getCreateAttachmentForm == null) {
      throw new Error('Could not get createAttachmentForm');
    }

    const attachForm = form.data.getCreateAttachmentForm;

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

    setComplete(true);
    setProgress(undefined);

    if (res.status >= 400) {
      throw new Error('Could not upload the file.');
    }

    const attachRes = await attachFileToNotebook({ handle: attachForm.handle });
    if (attachRes.data?.attachFileToPad == null) {
      throw new Error('Could not attach file to pad.');
    }

    const { url } = attachRes.data.attachFileToPad;

    runner.setUrl(url);
    props.onRun();
  }

  async function onChangeAttach(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files == null || e.target.files.length === 0) {
      throw new Error('No files were selected');
    }

    await attachFile(e.target.files[0]);
  }

  return (
    <div css={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {fileUploadInputRef.current?.files?.item(0)?.name}

      <input
        ref={fileUploadInputRef}
        css={{ display: 'none' }}
        type="file"
        onChange={onChangeAttach}
      />

      <Button
        type="primary"
        disabled={storage.hasReachedLimit}
        onClick={() => {
          fileUploadInputRef.current?.click();
        }}
      >
        Upload CSV
      </Button>
      {progress != null && <Progress progress={progress} />}
      {complete && <>Upload Complete</>}

      <div css={{ marginTop: 'auto' }}>
        <UpgradeWarningBlock
          type="storage"
          variant="block"
          workspaceId={props.workspaceId}
          noun="MBs"
        />
      </div>
    </div>
  );
};
