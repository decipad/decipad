import { getNotebookContent } from '@decipad/services/notebooks';
import { debug } from './debug';
import { TOperation } from '@udecode/plate';
import { suggestNewContentToFulfillRequest } from './suggestNewContentToFulfillRequest';
import { suggestEditorChanges } from './suggestEditorChanges';

export const notebookAssistant = async (
  notebookId: string,
  request: string
): Promise<TOperation[]> => {
  debug('notebookAssistant', { notebookId, request });
  const content = await getNotebookContent(notebookId);
  const newContent = await suggestNewContentToFulfillRequest(content, request);
  return suggestEditorChanges(content, newContent);
};
