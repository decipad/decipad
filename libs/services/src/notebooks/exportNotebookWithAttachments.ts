import { Document } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate';
import Zip from 'adm-zip';
import { exportNotebookContent } from './exportNotebookContent';
import { notebookMeta } from './notebookMeta';
import { getAttachmentContent } from '../blobs/attachments';

interface ExportNotebookWithAttachmentsResult {
  title: string;
  content: Buffer;
  contentType: string;
}

const serialize = (_: string, value: unknown): unknown =>
  typeof value === 'bigint' ? value.toString() : value;

const getNotebookTitle = (document: Document): string =>
  getNodeString(document.children[0]) || 'notebook';

export const exportNotebookWithAttachments = async (
  notebookId: string,
  remoteUpdates?: string
): Promise<ExportNotebookWithAttachmentsResult> => {
  const zip = new Zip();
  const doc = await exportNotebookContent(notebookId, remoteUpdates);
  zip.addFile(
    'notebook.json',
    Buffer.from(JSON.stringify(doc, serialize, '\t'), 'utf-8')
  );
  const meta = await notebookMeta(notebookId);
  zip.addFile(
    'meta.json',
    Buffer.from(JSON.stringify(meta, null, '\t'), 'utf-8')
  );

  for (const attachment of meta.attachments) {
    // eslint-disable-next-line no-await-in-loop
    const attachmentContent = await getAttachmentContent(
      notebookId,
      attachment.fileName,
      attachment.id
    );
    zip.addFile(
      `/attachments/${attachment.id}_${attachment.fileName}`,
      attachmentContent
    );
  }

  return {
    title: getNotebookTitle(doc),
    content: zip.toBuffer(),
    contentType: 'application/zip',
  };
};
