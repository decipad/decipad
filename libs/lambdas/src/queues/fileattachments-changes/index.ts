import assert from 'assert';
import handle from '../handle';
import { remove } from '../../services/blobs/attachments';

export const handler = handle(attachmentsChangesHandler);

async function attachmentsChangesHandler(
  event: TableRecordChanges<FileAttachmentRecord>
) {
  const { table, action, recordBeforeDelete } = event;

  assert.equal(table, 'fileattachments');
  if (action !== 'delete') {
    return;
  }

  if (!recordBeforeDelete) {
    return;
  }

  await remove(recordBeforeDelete.filename);
}
