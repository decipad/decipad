/* eslint-disable no-console */
import { ChangeEvent, type FC } from 'react';
import { ConnectionProps } from './types';
import {
  useAttachFileToNotebookMutation,
  useGetCreateAttachmentFormMutation,
} from '@decipad/graphql-client';
import axios from 'axios';
import { URLRunner } from '../runners';

export const CSVConnection: FC<ConnectionProps> = (props) => {
  const [, getCreateAttachmentForm] = useGetCreateAttachmentFormMutation();
  const [, attachFileToNotebook] = useAttachFileToNotebookMutation();

  async function attachFile(file: File) {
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

    runner.setUrl(url);
    props.onRun();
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
