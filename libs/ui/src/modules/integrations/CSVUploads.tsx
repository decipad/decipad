import { ChangeEvent, FC, useRef, useState } from 'react';
import {
  useAttachFileToWorkspaceMutation,
  useCreateExternalDataSourceMutation,
  useGetCreateAttachmentFormWorkspaceMutation,
} from '@decipad/graphql-client';
import axios from 'axios';
import { Button, Divider, Progress } from '../../shared';
import { useResourceUsage } from '@decipad/react-contexts';
import styled from '@emotion/styled';
import { cssVar } from '../../primitives';
import { env } from '@decipad/client-env';

const ONE_MEGABYTE = 1_000_000;

async function isCSV(url: string) {
  const res = await fetch(url);

  const contentType = res.headers.get('Content-Type');
  if (contentType == null) {
    return false;
  }

  return contentType != null && contentType === 'text/csv';
}

export const CSVUploads: FC<{
  workspaceId: string;
  afterUpload?: (_: string) => void;
}> = ({ workspaceId, afterUpload = () => {} }) => {
  const fileUploadInputRef = useRef<HTMLInputElement>(null);
  const fileUrlInputRef = useRef<HTMLInputElement>(null);

  const [, getCreateAttachmentFormWorkspace] =
    useGetCreateAttachmentFormWorkspaceMutation();
  const [, attachFileToWorkspace] = useAttachFileToWorkspaceMutation();
  const [, createExternalDataSource] = useCreateExternalDataSourceMutation();

  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [complete, setComplete] = useState(false);
  const [fileName, setFileName] = useState<string | undefined>(undefined);

  const [error, onError] = useState<string | undefined>(undefined);

  const { storage } = useResourceUsage();

  const onChangeAttach = async (
    e: ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    onError(undefined);
    setComplete(false);
    setFileName(undefined);

    if (e.target.files == null || e.target.files.length === 0) {
      onError('No files were selected');
      return;
    }

    const file = e.target.files[0];

    if (file.size > env.VITE_MAX_ATTACHMENT_SIZE) {
      onError(
        `Sorry, but the selected file exceeds the ${
          env.VITE_MAX_ATTACHMENT_SIZE / ONE_MEGABYTE
        }MB limit.`
      );
      return;
    }

    const form = await getCreateAttachmentFormWorkspace({
      workspaceId,

      fileName: file.name,
      fileType: file.type,
    });

    if (form.data?.getCreateAttachmentFormWorkspace == null) {
      onError('Sorry, an error occured :(. Try again later please!');
      return;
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
      onError('Sorry, an error occured :(. Try again later please!');
      return;
    }

    const attachRes = await attachFileToWorkspace({
      handle: attachForm.handle,
    });

    if (attachRes.data?.attachFileToWorkspace == null) {
      onError('Sorry, an error occured :(. Try again later please!');
      return;
    }

    storage.incrementUsageBy(file.size / ONE_MEGABYTE);

    setProgress(undefined);
    setComplete(true);
    setFileName(file.name);

    afterUpload(attachRes.data.attachFileToWorkspace.url);
  };

  const onImportUrl = async () => {
    const url = fileUrlInputRef.current?.value;
    if (url == null) {
      console.error('url not present');
      return;
    }

    const isCsv = await isCSV(url);
    if (!isCsv) {
      console.error('not a csv');
      return;
    }

    const datasource = await createExternalDataSource({
      dataSource: {
        workspaceId,

        externalId: url,
        provider: 'csv',

        name: url,
      },
    });

    const dataUrl = datasource.data?.createExternalDataSource?.externalId;
    if (dataUrl == null) {
      console.error('Data url returned is invalid');
      return;
    }

    afterUpload(dataUrl);
  };

  return (
    <Wrapper>
      <div>
        <input ref={fileUploadInputRef} type="file" onChange={onChangeAttach} />
        <Button
          type="primary"
          onClick={() => fileUploadInputRef.current?.click()}
        >
          Upload CSV
        </Button>
        {progress != null && <Progress progress={progress} />}
        {complete && <p>File uploaded successfully!</p>}
        {fileName != null && <p>File Name: {fileName}</p>}
        {error != null && (
          <div>
            <p>Error</p>
            {error}
          </div>
        )}
      </div>
      <Divider />
      <div>
        <label htmlFor="file-url">CSV URL</label>
        <div>
          <input
            type="text"
            id="file-url"
            data-testid="csv-link"
            ref={fileUrlInputRef}
          />
          <Button type="primary" onClick={onImportUrl} testId="import-link-csv">
            Import
          </Button>
        </div>
      </div>
    </Wrapper>
  );
};

const Wrapper = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',

  '> div:first-child': {
    width: '100%',
    display: 'flex',

    input: {
      display: 'none',
    },
  },

  '> div:last-of-type': {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',

    '> div:first-of-type': {
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
  },

  input: {
    width: '100%',

    backgroundColor: cssVar('backgroundDefault'),
    borderRadius: '6px',
    padding: '6px 12px',
    border: `1px solid ${cssVar('borderDefault')}`,
  },

  button: {
    width: '100%',
  },
});
