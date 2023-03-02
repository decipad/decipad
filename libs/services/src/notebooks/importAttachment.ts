import { FileAttachmentRecord, PadRecord, User } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { NotebookAttachment } from './notebookMeta';
import { attachmentFilePath } from '../blobs/attachments';

export const importAttachment = async (
  meta: NotebookAttachment,
  targetNotebook: PadRecord,
  user: User
): Promise<FileAttachmentRecord> => {
  const data = await tables();
  const id = nanoid();
  const att: FileAttachmentRecord = {
    id,
    filesize: meta.fileSize,
    user_filename: meta.fileName,
    filetype: meta.fileType,
    user_id: user.id,
    resource_uri: `/pads/${targetNotebook.id}`,
    filename: attachmentFilePath(targetNotebook.id, meta.fileName, id),
  };
  await data.fileattachments.create(att);
  return att;
};
