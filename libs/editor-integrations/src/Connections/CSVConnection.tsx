import { ChangeEvent, type FC } from 'react';
import { ConnectionProps } from './types';
import {
  useAttachFileToNotebookMutation,
  useGetCreateAttachmentFormMutation,
} from '@decipad/graphql-client';
import axios from 'axios';

export const CSVConnection: FC<ConnectionProps> = (props) => {
  const [, getCreateAttachmentForm] = useGetCreateAttachmentFormMutation();
  const [, attachFileToNotebook] = useAttachFileToNotebookMutation();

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

    const res = await axios.post(attachForm.url, formData, {
      onUploadProgress: (bruh) => {
        console.log(bruh);
      },
    });

    if (res.status >= 400) {
      throw new Error('Bruh');
    }

    await attachFileToNotebook({ handle: attachForm.handle });
  }

  async function onChangeAttach(e: ChangeEvent<HTMLInputElement>) {
    debugger;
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
