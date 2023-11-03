import { NotebookAssistantEventProgress } from './useNotebookAssistantTypes';

export const humanizeMotebookAssistantProgressMessage = (
  message: NotebookAssistantEventProgress
) => {
  // TODO: humanize this
  switch (message.action) {
    case 'asked for block ids':
      return 'Looking where to apply changes...';
    case 'asked for internal element ids':
      return 'Looking for the relevant elements...';
    case 'asked to summarize changes':
      return 'Summarizing changes...';
    case 'generating decipad language code':
      return 'Generating Decipad language code...';
    case 'have block ids':
      return 'Found where to apply changes...';
    case 'have decipad language code':
      return 'Generated Decipad language code...';
    case 'have instruction index':
      return 'Found the relevant instructions...';
    case 'have new version of the document':
      return 'Have new version of the document...';
    case 'have response from the agent':
      return 'Got response from the agent...';
    case 'have specific element ids':
      return 'Found the relevant elements...';
    case 'have summary of changes':
      return 'Have summary of changes...';
    case 'sent initial instructions':
      return 'Sent initial instructions...';
    case 'sent relevant blocks':
      return 'Sent the relevant blocks...';
    case 'sent relevant instructions':
      return 'Sent the relevant instructions...';
    case 'sent the relevant elements':
      return 'Sent the relevant elements...';
  }
};
