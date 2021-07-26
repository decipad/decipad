import { TableRecordChanges, FileAttachmentRecord } from '../../types';
import assert from 'assert';
import handle from '../handle';
import { remove } from '../../services/blobs/attachments';

export const handler = handle(attachmentsChangesHandler);

async function attachmentsChangesHandler(
  event: TableRecordChanges<FileAttachmentRecord>
) {
  const { table } = event;
  assert.equal(table, 'fileattachments');

  if (event.action === 'delete') {
    await remove(event.recordBeforeDelete.filename);
  }
}
