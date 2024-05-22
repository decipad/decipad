import { IntegrationTypes } from '@decipad/editor-types';
import { CodeRunner, GenericRunner, URLRunner } from '../runners';
import { useEffect } from 'react';
import { pushResultToComputer } from '@decipad/live-connect';
import { getNodeString } from '@udecode/plate-common';
import { useComputer } from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';

function getRunner(options: {
  integration: IntegrationTypes.IntegrationBlock['integrationType'];
  types: IntegrationTypes.IntegrationBlock['typeMappings'];
  notebookId: string;
}): GenericRunner {
  switch (options.integration.type) {
    case 'csv':
      return new URLRunner(options.integration.csvUrl, options.types);
    case 'codeconnection':
      return new CodeRunner(options.notebookId);
    default:
      throw new Error('NOT IMPLEMENTED');
  }
}

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): void => {
  const computer = useComputer();

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  useEffect(() => {
    const varName = getNodeString(element.children[0]);
    const runner = getRunner({
      integration: element.integrationType,
      types: element.typeMappings,
      notebookId,
    });

    async function run() {
      const res = await runner.import();
      if (res == null) {
        // TODO: Error handling
        return;
      }

      pushResultToComputer(computer, element.id, varName, res);
    }

    run();

    return () => {
      pushResultToComputer(computer, element.id, varName, undefined);
    };
  }, [
    computer,
    element.children,
    element.id,
    element.integrationType,
    element.typeMappings,
    notebookId,
  ]);
};
