import type { TOperation } from '@udecode/plate';
import { useCallback, useEffect, useState } from 'react';
import { useNotebookAssistant } from './useNotebookAssistant';
import { useToast } from '@decipad/toast';
import { EditorController } from '@decipad/notebook-tabs';
import { humanizeMotebookAssistantProgressMessage } from './notebookAssistantProgressMessages';
import { NotebookAssistantEventProgress } from './useNotebookAssistantTypes';
import { Message } from '@decipad/react-contexts';
import { nanoid } from 'nanoid';

export interface NotebookAssistantHelperOptions {
  notebookId: string;
  controller: EditorController;
  addMessage: (message: Message) => unknown;
  updateMessage: (message: Message) => unknown;
  deleteMessage: (messageId: string) => unknown;
  onceDone: () => unknown;
}

export const useNotebookAssistantHelper = ({
  notebookId,
  controller,
  onceDone,
  addMessage,
  updateMessage,
  deleteMessage,
}: NotebookAssistantHelperOptions) => {
  const toast = useToast();
  const [haveFatalError, setHaveFatalError] = useState(false);
  const [appliedOperations, setAppliedOperations] = useState(false);
  const [haveSummary, setHaveSummary] = useState(false);

  const onError = useCallback(
    (error: string) => {
      toast(error, 'error');
      setHaveFatalError(true);
    },
    [toast]
  );

  const onPrompt = useCallback(() => {
    setAppliedOperations(false);
    setHaveSummary(false);
  }, []);

  const onOperations = useCallback(
    (ops: TOperation[]) => {
      const toastId = toast.info('Applying changes...', { autoDismiss: false });
      // Disable normalizer
      if (ops.length > 0) {
        controller.WithoutNormalizing(() => {
          for (const op of ops) {
            try {
              // We apply the changes as if they are "remote".
              // So we need this to avoid a cycle.
              (op as any).IS_LOCAL_SYNTHETIC = true;
              controller.apply(op as TOperation);
            } catch (err) {
              toast.error('Error applying changes');
              console.error('error applying: ', op, err);
              throw err;
            }
          }
        });
      }
      toast.delete(toastId);
      setAppliedOperations(true);
    },
    [controller, toast]
  );

  const onProgress = useCallback(
    (event: NotebookAssistantEventProgress) => {
      addMessage({
        id: nanoid(),
        role: 'user',
        type: 'action',
        content: humanizeMotebookAssistantProgressMessage(event),
      });
      console.log(`${humanizeMotebookAssistantProgressMessage(event)}...`);
    },
    [addMessage]
  );

  const onSummary = useCallback(
    (summary: string) => {
      addMessage({
        role: 'assistant',
        id: nanoid(),
        content: summary,
        status: 'success',
        replyTo: '',
      });
      setHaveSummary(true);
    },
    [addMessage]
  );

  useEffect(() => {
    if (haveFatalError || (appliedOperations && haveSummary)) {
      onceDone();
    }
  }, [appliedOperations, haveFatalError, haveSummary, onceDone]);

  return useNotebookAssistant(notebookId, updateMessage, {
    onProgress,
    onError,
    onOperations,
    onPrompt,
    onSummary,
  });
};
