/* eslint-disable jest/no-done-callback */
/* eslint-disable no-use-before-define */
import { promisify } from 'util';
import { nanoid } from 'nanoid';
import { DocumentClient } from 'aws-sdk/clients/dynamodb';
import { Endpoint } from 'aws-sdk';
import { DocSyncRecord } from '@decipad/backendtypes';
import { testWithSandbox as test } from '@decipad/backend-test-sandbox';
import { timeout, getDefined } from '@decipad/utils';
import { withLock } from '.';

test('dynamodb lock', (ctx) => {
  const { test: it } = ctx;
  it('works for an unexisting record', async () => {
    const reader = await concurrentWrites(3);
    console.log('writers finished');
    const latest = getDefined(
      await reader.read(),
      'expected latest document to exist'
    );
    expect(latest.version).toBe(3);
    expect(latest.seq).toBe(3);
  });
});

/* Client */

function createClient(): DocumentClient {
  const port = getDefined(
    process.env.ARC_TABLES_PORT,
    'need process.env.ARC_TABLES_PORT'
  );
  return new DocumentClient({
    endpoint: new Endpoint(`http://localhost:${port}`),
    region: process.env.AWS_REGION || 'us-west-2',
  });
}

/* Writers */

class Writer {
  private seq: number;
  constructor(seq: number) {
    this.seq = seq;
  }

  async write(id: string): Promise<void> {
    const locking = await withLock(createClient(), 'docsync');
    await locking(
      id,
      async (record: Omit<DocSyncRecord, 'version'> = { id, seq: [] }) => {
        record.seq?.push(this.seq);
        await timeout(this.seq * 100);
        return record;
      }
    );
  }
}

function createWriters(writersCount: number): Writer[] {
  const writers: Writer[] = [];
  for (let i = 0; i < writersCount; i += 1) {
    writers.push(new Writer(i));
  }
  return writers;
}

/* Reader */

class Reader {
  private id: string;
  constructor(id: string) {
    this.id = id;
  }

  async read(): Promise<DocSyncRecord | undefined> {
    const client = createClient();
    const getDoc = promisify(client.get.bind(client));
    return (
      await getDoc({
        TableName: 'docsync',
        Key: { id },
        ConsistentRead: true,
      })
    ).Item as DocSyncRecord;
  }
}

function createReader(id: string): Reader {
  return new Reader(id);
}

/* Execute the writes */

async function concurrentWrites(writersCount: number): Promise<Reader> {
  const writers = createWriters(writersCount);
  const id = nanoid();
  await Promise.all(writers.map((writer) => writer.write(id)));
  return createReader(id);
}
