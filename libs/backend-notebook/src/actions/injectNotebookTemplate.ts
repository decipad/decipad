import { exportNotebookContent } from '@decipad/services/notebooks';
import { ServerSideNotebookApi } from '../types';
import { CustomAction } from '@decipad/notebook-open-api';
import { tables } from '@decipad/tables';
import { forbidden, notFound } from '@hapi/boom';
import { z } from 'zod';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import { RootDocument } from '@decipad/editor-types';
import { insertNodes, withoutNormalizing } from '@udecode/plate-common';

export const injectNotebookTemplate: CustomAction<
  Parameters<ServerSideNotebookApi['injectNotebookTemplate']>[0],
  ReturnType<ServerSideNotebookApi['injectNotebookTemplate']>
> = {
  summary: 'generates Decipad language code from a prompt',
  parameterSchema: () =>
    z.object({
      notebookTemplateId: z.string(),
    }),
  requiresNotebook: true,
  handler: async (editor, { notebookTemplateId }) => {
    const data = await tables();
    const template = await data.pads.get({ id: notebookTemplateId });
    if (!template) {
      throw notFound('no such template');
    }
    if (!template.isPublic) {
      throw forbidden();
    }

    const content = (await exportNotebookContent(
      notebookTemplateId
    )) as RootDocument;
    const { verbalized } = verbalizeDoc(content);

    withoutNormalizing(editor, () => {
      for (const v of verbalized) {
        insertNodes(editor, [v.element], { at: [editor.children.length] });
      }
    });
  },
};
