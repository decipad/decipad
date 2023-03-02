import Zip from 'adm-zip';
import { PadRecord, User } from '@decipad/backendtypes';
import Boom from '@hapi/boom';
import { importNotebookContent } from './importNotebookContents';
import { NotebookMeta } from './notebookMeta';
import { parseJSON } from './parseJSON';
import { importAttachment } from './importAttachment';

export interface ImportNotebookProps {
  workspaceId: string;
  source: Buffer;
  user: User;
  pad?: PadRecord;
}

export const importNotebook = async (
  options: ImportNotebookProps
): Promise<PadRecord> => {
  const zip = new Zip(options.source);
  const docEntry = zip.getEntry('notebook.json');
  if (!docEntry) {
    throw Boom.badRequest('zip file does not contain notebook.json entry');
  }
  const doc = docEntry.getData().toString('utf-8');
  const pad = await importNotebookContent({
    ...options,
    source: doc,
  });

  const metaEntry = zip.getEntry('meta.json');
  if (!metaEntry) {
    throw Boom.badRequest('zip file does not contain meta.json entry');
  }
  const meta = parseJSON(metaEntry.getData().toString('utf-8')) as NotebookMeta;

  if (!Array.isArray(meta.attachments)) {
    throw new Error('invalid meta.attachments');
  }

  for (const attachment of meta.attachments) {
    // eslint-disable-next-line no-await-in-loop
    await importAttachment(attachment, pad, options.user);
  }

  return pad;
};
