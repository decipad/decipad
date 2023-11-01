import type { TOperation } from '@udecode/plate';
import { useCallback, useEffect, useState } from 'react';
import { useNotebookAssistant } from './useNotebookAssistant';
import { useToast } from '@decipad/toast';
import { EditorController } from '@decipad/notebook-tabs';
import { humanizeMotebookAssistantProgressMessage } from './notebookAssistantProgressMessages';
import { NotebookAssistantEventProgress } from './useNotebookAssistantTypes';

export interface NotebookAssistantHelperOptions {
  notebookId: string;
  controller: EditorController;
  onceDone: () => unknown;
}

export const useNotebookAssistantHelper = ({
  notebookId,
  controller,
  onceDone,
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

  const onProgress = useCallback((event: NotebookAssistantEventProgress) => {
    console.log(`${humanizeMotebookAssistantProgressMessage(event)}...`);
  }, []);

  const onSummary = useCallback(
    (summary: string) => {
      toast.success(summary);
      setHaveSummary(true);
    },
    [toast]
  );

  useEffect(() => {
    if (haveFatalError || (appliedOperations && haveSummary)) {
      onceDone();
    }
  }, [appliedOperations, haveFatalError, haveSummary, onceDone]);

  return useNotebookAssistant(notebookId, {
    onProgress,
    onError,
    onOperations,
    onPrompt,
    onSummary,
  });
};
