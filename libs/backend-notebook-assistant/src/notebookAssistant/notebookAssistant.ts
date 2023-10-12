import { getNotebookContent } from '@decipad/backend-notebook-content';
import { debug } from '../debug';
import { suggestNewContentToFulfillRequest } from './suggestNewContentToFulfillRequest';
import { suggestEditorChanges } from './suggestEditorChanges';
import { TOperation } from '@udecode/plate';
import { fixElementIds } from '../utils/fixElementIds';

export interface NotebookAssistantReply {
  operations: TOperation[];
  summary: string;
}

export const notebookAssistant = async (
  notebookId: string,
  request: string
): Promise<NotebookAssistantReply> => {
  debug('notebookAssistant', { notebookId, request });
  const oldDocument = await getNotebookContent(notebookId);
  const { newDocument, summary } = await suggestNewContentToFulfillRequest(
    oldDocument,
    request
  );
  return {
    operations: suggestEditorChanges(
      oldDocument,
      fixElementIds(oldDocument, newDocument)
    ),
    summary,
  };
};
