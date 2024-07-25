import { fetch } from '@decipad/fetch';
import { CreateAttachmentFormResult } from '../types';

export const putRemoteResult = async <T>(
  notebookId: string,
  result: T,
  encode: (o: T) => Promise<Blob>
) => {
  const formFetchResult = await fetch(
    `/api/pads/${encodeURIComponent(notebookId)}/computer-cache`,
    {
      method: 'POST',
    }
  );
  if (!formFetchResult.ok) {
    throw new Error(
      `Failed to fetch remote cache for notebook ${notebookId}: ${formFetchResult.statusText}`
    );
  }

  const form = (await formFetchResult.json()) as CreateAttachmentFormResult;

  const formData = new FormData();
  for (const [key, value] of Object.entries(form.fields)) {
    formData.append(key, value);
  }
  formData.append('file', await encode(result), form.key);

  await fetch(form.url, {
    method: 'POST',
    body: formData,
    headers: { 'content-type': form.fields.ContentType },
  });
};
