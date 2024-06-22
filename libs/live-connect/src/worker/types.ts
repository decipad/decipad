import { ImportResultMeta } from '@decipad/import';

export interface SerializedImportResult {
  meta?: ImportResultMeta;
  result?: ArrayBuffer;
  rawResult?: string | JSON;
}
