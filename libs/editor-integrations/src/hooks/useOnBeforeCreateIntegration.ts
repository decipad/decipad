import { IntegrationTypes } from '@decipad/editor-types';
import { useAddAttachmentToNotebookMutation } from '@decipad/graphql-client';
import { useNotebookRoute } from '@decipad/routing';
import { useCallback } from 'react';

/**
 * Returns the attachment ID from a file handle
 *
 * @example /workspaces/{workspaceId}/attachments/{attachmentId}
 * @throws if you supply an incorrect URL
 */
const getAttachmentId = (url: string) => {
  const splitValues = url.split('/');

  if (splitValues.length > 0) {
    const attachmentId = splitValues.at(-1);

    return attachmentId;
  }

  return null;
};

export const useOnBeforeCreateIntegration = () => {
  const { notebookId } = useNotebookRoute();
  const [, addAttachmentToNotebook] = useAddAttachmentToNotebookMutation();

  const onBeforeCreateIntegration = useCallback(
    async (
      block: IntegrationTypes.IntegrationBlock
    ): Promise<IntegrationTypes.IntegrationBlock> => {
      switch (block.integrationType.type) {
        case 'csv': {
          const attachmentId = getAttachmentId(block.integrationType.csvUrl);
          if (attachmentId) {
            const res = await addAttachmentToNotebook({
              attachmentId,
              notebookId,
            });

            if (res.data?.addAttachmentToPad == null) {
              return block;
            }

            const newBlock: IntegrationTypes.IntegrationBlock = {
              ...block,
              integrationType: {
                ...block.integrationType,
                csvUrl: res.data.addAttachmentToPad.url,
              },
            };

            return newBlock;
          }

          return block;
        }
        default: {
          return block;
        }
      }
    },
    [addAttachmentToNotebook, notebookId]
  );

  return onBeforeCreateIntegration;
};
