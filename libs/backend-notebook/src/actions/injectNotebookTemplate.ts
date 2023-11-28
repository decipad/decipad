import { exportNotebookContent } from '@decipad/services/notebooks';
import { ServerSideNotebookApi } from '../types';
import { CustomAction } from '@decipad/notebook-open-api';
import { tables } from '@decipad/tables';
import { forbidden, notFound } from '@hapi/boom';
import { z } from 'zod';
import { verbalizeDoc } from '@decipad/doc-verbalizer';
import {
  AnyElement,
  ELEMENT_TAB,
  ELEMENT_TITLE,
  RootDocument,
} from '@decipad/editor-types';
import {
  getNodeString,
  insertNodes,
  isElement,
  withoutNormalizing,
} from '@udecode/plate-common';

export const injectNotebookTemplate: CustomAction<
  Parameters<ServerSideNotebookApi['injectNotebookTemplate']>[0],
  ReturnType<ServerSideNotebookApi['injectNotebookTemplate']>
> = {
  summary: 'injects the content of a notebook template into the notebook',
  parameterSchema: () =>
    z.object({
      notebookTemplateId: z.string(),
    }),
  response: {
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          elementId: {
            type: 'string',
          },
          description: {
            type: 'string',
          },
        },
      },
    },
  },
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

    let title = 'Title';
    withoutNormalizing(editor, () => {
      for (const { element } of verbalized) {
        if (isElement(element)) {
          if (element.type !== ELEMENT_TITLE) {
            title = getNodeString(element);
          } else {
            insertNodes(editor, [element as AnyElement], {
              at: [editor.children.length],
            });
          }
        }
      }
    });

    return verbalizeDoc({
      children: [
        {
          type: ELEMENT_TITLE,
          id: 'title-id',
          children: [{ text: title }],
        },
        {
          type: ELEMENT_TAB,
          id: 'tab-id',
          name: 'First tab',
          children: editor.children,
        },
      ],
    }).verbalized.map((v) => ({
      elementId: v.element.id,
      description: v.verbalized,
    }));
  },
};
