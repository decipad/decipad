import Zip from 'adm-zip';
import Boom from '@hapi/boom';
import { PadRecord, User } from '@decipad/backendtypes';
import { app as getAppConfig } from '@decipad/config';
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

const {
  limits: { maxAttachmentSize },
} = getAppConfig();

export const tryImportNotebook = async (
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
    const attPath = `/attachments/${attachment.id}_${attachment.fileName}`;
    const attEntry = zip.getEntry(attPath);
    if (!attEntry) {
      throw Boom.badRequest(
        `archive does not contain attachment file at ${attPath}`
      );
    }
    const attData = attEntry.getData();
    if (attData.length > maxAttachmentSize) {
      throw Boom.forbidden(
        `attachment file size at ${attPath} exceeds maximum size`
      );
    }
    // eslint-disable-next-line no-await-in-loop
    await importAttachment({
      meta: attachment,
      content: attData,
      targetNotebook: pad,
      user: options.user,
    });
  }

  return pad;
};

export const importNotebook = async (
  options: ImportNotebookProps
): Promise<PadRecord> => {
  try {
    return await tryImportNotebook(options);
  } catch (err) {
    return importNotebookContent({
      ...options,
      source: options.source.toString('utf-8'),
    });
  }
};
