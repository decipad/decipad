import type {
  IdentifiedError,
  IdentifiedResult,
  RemoteComputer,
} from '@decipad/remote-computer';
import type { NotebookError } from '../types';
import { formatError } from '@decipad/format';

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

export const gatherNotebookErrors = (
  computer: RemoteComputer
): Array<NotebookError> => {
  const { blockResults } = computer.results.value;
  return Object.values(blockResults)
    .filter(
      (blockResult) =>
        blockResult.type === 'identified-error' ||
        blockResult.result.type.kind === 'type-error'
    )
    .map((erroredBlockResult) => errorFromBlockResult(erroredBlockResult));
};
