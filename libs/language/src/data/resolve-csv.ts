import { Buffer } from 'buffer';
import { csv } from '@decipad/externaldata';
import { DataTable } from './DataTable';
import { bufferBody } from './buffer-body';

export async function resolveCsv(
  bodyStream: AsyncIterable<ArrayBuffer>
): Promise<DataTable> {
  const body = Buffer.from(await bufferBody(bodyStream)).toString('utf-8');
  return csv(body);
}
