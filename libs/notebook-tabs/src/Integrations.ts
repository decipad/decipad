import { Computer } from '@decipad/computer-interfaces';
import { IntegrationTypes } from '@decipad/editor-types';
// TODO: move files to here.
import { getRunner } from '@decipad/editor-integrations';
import { getNodeString } from '@udecode/plate-common';
import { timeout } from '@decipad/utils';

const WAIT_BEFORE_CHECKING_RESULT = 3000;

export const processIntegration = (
  notebookId: string,
  computer: Computer,
  integrationBlock: IntegrationTypes.IntegrationBlock
): void => {
  const variableName = getNodeString(integrationBlock.children[0]);
  const { id, typeMappings } = integrationBlock;

  const runner = getRunner({
    id,
    computer,
    notebookId,
    integration: integrationBlock,
    integrationType: undefined,
    name: variableName,
    types: typeMappings,
    filters: [], // TODO
  });

  computer
    .waitForTriedCache()
    .then(() => timeout(WAIT_BEFORE_CHECKING_RESULT))
    .then(() => {
      const result = computer.getBlockIdResult(id);
      if (result != null && result.type === 'computer-result') {
        // Computer already has value
        return;
      }

      return runner.import();
    })
    .finally(() => runner.clean());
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

