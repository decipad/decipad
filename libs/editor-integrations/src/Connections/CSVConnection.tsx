/* eslint-disable no-console */
import { ChangeEvent, type FC } from 'react';
import { ConnectionProps } from './types';
import {
  useAttachFileToNotebookMutation,
  useGetCreateAttachmentFormMutation,
} from '@decipad/graphql-client';
import axios from 'axios';
import { ImportParams, tryImport } from '@decipad/import';
import { useCSVConnectionStore, useComputer } from '@decipad/react-contexts';

function getString(value: string | JSON): string {
  if (typeof value === 'string') {
    return value;
  }

  return JSON.stringify(value);
}

export const CSVConnection: FC<ConnectionProps> = (props) => {
  const [, getCreateAttachmentForm] = useGetCreateAttachmentFormMutation();
  const [, attachFileToNotebook] = useAttachFileToNotebookMutation();

  const computer = useComputer();
  const setter = useCSVConnectionStore((s) => s.Set);

  async function attachFile(file: File) {
    const form = await getCreateAttachmentForm({
      notebookId: props.notebookId,
      fileName: file.name,
      fileType: file.type,
    });

    if (form.data?.getCreateAttachmentForm == null) {
      throw new Error('Bruh');
    }

    const attachForm = form.data.getCreateAttachmentForm;

    const formData = new FormData();
    for (const { key, value } of attachForm.fields) {
      formData.set(key, value);
    }
    formData.set('file', file);

    const res = await axios.post(attachForm.url, formData, {
      onUploadProgress: (bruh) => {
        console.log(bruh);
      },
    });

    if (res.status >= 400) {
      throw new Error('Bruh');
    }

    const attachRes = await attachFileToNotebook({ handle: attachForm.handle });
    if (attachRes.data?.attachFileToPad == null) {
      throw new Error('Bruh');
    }
    const { url } = attachRes.data.attachFileToPad;

    const params: ImportParams = {
      provider: 'csv',
      computer,
      url: new URL(url),
    };

    // TODO: use the worker to import the CSV
    const imported = await tryImport(params, {
      useFirstRowAsHeader: true,
    });

    const csvResult = imported[0].result;
    const csvRawResult = imported[0].rawResult;
    if (csvResult == null || csvRawResult == null) {
      throw new Error('Bruh');
    }

    props.setResultPreview(csvResult);
    props.setRawResult(getString(csvRawResult));

    setter({ CsvUrl: url });
  }

  async function onChangeAttach(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files == null || e.target.files.length === 0) {
      throw new Error('no files???');
    }

    await attachFile(e.target.files[0]);
  }

  return (
    <div>
      <input type="file" onChange={onChangeAttach} />
    </div>
  );
};
