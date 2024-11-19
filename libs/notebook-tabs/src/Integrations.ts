import { Computer } from '@decipad/computer-interfaces';
import { IntegrationTypes } from '@decipad/editor-types';
// TODO: move files to here.
import { getRunner } from '@decipad/editor-integrations';
import { getNodeString } from '@udecode/plate-common';

export const processIntegration = (
  notebookId: string,
  computer: Computer,
  integrationBlock: IntegrationTypes.IntegrationBlock
): void => {
  debugger;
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

  computer.waitForTriedCache().then(() => {
    const result = computer.getBlockIdResult(id);
    if (result != null && result.type === 'computer-result') {
      // Computer already has value
      return;
    }

    return runner.import();
  });
};

