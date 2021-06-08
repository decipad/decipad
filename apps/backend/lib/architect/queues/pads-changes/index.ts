import assert from 'assert';
// import tables from '../../../tables';
import handle from '../../../queues/handler';

export const handler = handle(padsChangesHandler);

async function padsChangesHandler(event: TableRecordChanges<Pad>) {
  const { table, action, args } = event;

  assert.equal(table, 'pads');

  console.log('padsChangesHandler', table, action, args);
}
