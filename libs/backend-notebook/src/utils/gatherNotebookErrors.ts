import type {
  IdentifiedError,
  IdentifiedResult,
  RemoteComputer,
} from '@decipad/remote-computer';
import type { NotebookError } from '../types';
import { formatError } from '@decipad/format';
import { EditorController } from '@decipad/notebook-tabs';
import { fullRootEditorToProgram } from '@decipad/editor-language-elements';
import { Subscription } from 'rxjs';

const errorStringFromBlockResult = (
  blockResult: IdentifiedResult | IdentifiedError
): string => {
  if (blockResult.type === 'identified-error' && blockResult.error) {
    const { message, detailMessage } = blockResult.error;
    return `${message}${detailMessage ? `. ${detailMessage}` : ''}`;
  }
  const type = blockResult.result?.type;
  if (type?.kind === 'type-error') {
    return formatError('en-US', type.errorCause);
  }
  return 'unknown';
};

const errorFromBlockResult = (
  blockResult: IdentifiedResult | IdentifiedError
): NotebookError => ({
  elementId: blockResult.id,
  error: errorStringFromBlockResult(blockResult),
});

export const gatherNotebookErrors = async (
  editor: EditorController,
  computer: RemoteComputer
): Promise<Array<NotebookError>> => {
  const program = await fullRootEditorToProgram(editor, computer);
  computer.pushCompute({
    program,
  });
  let subscription: Subscription | undefined;
  return new Promise<Array<NotebookError>>((resolve) => {
    subscription = computer.results.subscribe((blockResults) => {
      resolve(
        Object.values(blockResults)
          .filter(
            (blockResult) =>
              blockResult.type === 'identified-error' ||
              blockResult.result.type.kind === 'type-error'
          )
          .map((erroredBlockResult) => errorFromBlockResult(erroredBlockResult))
      );
    });
  }).finally(() => {
    subscription?.unsubscribe();
  });
};
