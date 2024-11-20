import { Computer } from '@decipad/computer-interfaces';
import { IntegrationTypes } from '@decipad/editor-types';
import { getRunner } from './runners';
import { getNodeString } from '@udecode/plate-common';
import { timeout } from '@decipad/utils';

const WAIT_BEFORE_CHECKING_RESULT = 3000;

const hasValidResult = (computer: Computer, resultId: string): boolean => {
  const result = computer.getBlockIdResult(resultId);

  return result != null && result.type === 'computer-result';
};

const pushIntegration = (
  notebookId: string,
  computer: Computer,
  block: IntegrationTypes.IntegrationBlock
): void => {
  const variableName = getNodeString(block.children[0]);
  const { id, typeMappings } = block;

  const runner = getRunner({
    id,
    computer,
    notebookId,
    integration: block,
    integrationType: undefined,
    name: variableName,
    types: typeMappings,
    filters: [], // TODO
  });

  runner.import(computer);
  runner.clean();
};

export const withComputerCacheIntegration = (
  notebookId: string,
  computer: Computer
) => {
  let hasTriedCache = false;

  const blocksToProcess = new Map<string, IntegrationTypes.IntegrationBlock>();

  computer
    .waitForTriedCache()
    .then(() => timeout(WAIT_BEFORE_CHECKING_RESULT))
    .finally(() => {
      for (const block of blocksToProcess.values()) {
        if (hasValidResult(computer, block.id)) {
          console.log('skipping integration');
          continue;
        }

        console.log('push integration after cache');
        pushIntegration(notebookId, computer, block);
      }

      hasTriedCache = true;
    });

  return (
    notebookId: string,
    computer: Computer,
    block: IntegrationTypes.IntegrationBlock
  ) => {
    if (!hasTriedCache) {
      blocksToProcess.set(block.id, block);
      return;
    }

    console.log('new integration!');
    pushIntegration(notebookId, computer, block);
  };
};

export const createIntegrationManager = (
  notebookId: string,
  computer: Computer,
  processIntegration: (
    notebookId: string,
    computer: Computer,
    block: IntegrationTypes.IntegrationBlock
  ) => void
) => {
  const integrationIdToLastRanTime = new Map<string, string>();

  return (block: IntegrationTypes.IntegrationBlock) => {
    if (block.timeOfLastRun == null) {
      // This isn't the place to set a time. We leave that up to normalizers.
      return;
    }

    const lastRanTime = integrationIdToLastRanTime.get(block.id);
    if (lastRanTime === block.timeOfLastRun) {
      return;
    }

    integrationIdToLastRanTime.set(block.id, block.timeOfLastRun);

    processIntegration(notebookId, computer, block);
  };
};

