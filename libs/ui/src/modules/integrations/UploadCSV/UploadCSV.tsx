/* eslint decipad/css-prop-named-variable: 0 */
import { ChangeEvent, FC, useRef, useState } from 'react';
import {
  useAttachFileToWorkspaceMutation,
  useCreateExternalDataSourceMutation,
  useGetCreateAttachmentFormWorkspaceMutation,
} from '@decipad/graphql-client';
import axios from 'axios';
import {
  Button,
  InputField,
  MenuItem,
  MenuList,
  Progress,
} from '../../../shared';
import { useResourceUsage } from '@decipad/react-contexts';
import * as Styled from './styles';
import { useActiveElement } from '@decipad/react-utils';

const ONE_MEGABYTE = 1_000_000;

async function isCSV(url: string) {
  const res = await fetch(url);

  const contentType = res.headers.get('Content-Type');
  if (contentType == null) {
    return false;
  }

  return contentType != null && contentType === 'text/csv';
}

export const UploadCSV: FC<{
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

  const { storage } = useResourceUsage();

  const [openSelect, setOpenSelect] = useState(false);

  const [fileUrl, setFileUrl] = useState('');
  const [openURLInput, setOpenURLInput] = useState(false);

  const formRef = useActiveElement<HTMLFormElement>(() =>
    setOpenURLInput(false)
  );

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
    <Styled.Wrapper>
      {!openURLInput ? (
        <>
          <Styled.FileUpload
            ref={fileUploadInputRef}
            type="file"
            accept=".csv"
            onChange={onChangeAttach}
          />
          <MenuList
            root
            dropdown
            open={openSelect}
            onChangeOpen={setOpenSelect}
            trigger={
              <Button type="primary" onClick={() => setOpenSelect(true)}>
                Add CSV
              </Button>
            }
          >
            <MenuItem
              css={{ minWidth: '160px' }}
              onSelect={() => {
                fileUploadInputRef.current?.click();
              }}
            >
              Upload file
            </MenuItem>
            <MenuItem
              css={{ minWidth: '160px' }}
              onSelect={() => setOpenURLInput(true)}
            >
              Import from link
            </MenuItem>
          </MenuList>
        </>
      ) : (
        <>
          {progress != null && <Progress progress={progress} />}
          {complete && <p>File uploaded successfully!</p>}
          {fileName != null && <p>File Name: {fileName}</p>}

          <Styled.LinkWrapper ref={formRef} onSubmit={onImportUrl}>
            <InputField
              submitButton={
                <Button
                  submit
                  type="primary"
                  onClick={onImportUrl}
                  testId="import-link-csv"
                >
                  Import
                </Button>
              }
              required
              autoFocus
              testId="csv-link"
              size="small"
              placeholder="Link to CSV"
              value={fileUrl}
              onChange={setFileUrl}
            />
          </Styled.LinkWrapper>
        </>
      )}
    </Styled.Wrapper>
  );
};
