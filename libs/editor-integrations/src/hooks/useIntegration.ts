import { IntegrationTypes } from '@decipad/editor-types';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { useCallback, useEffect, useMemo } from 'react';
import { pushResultToComputer } from '@decipad/live-connect';
import { getNodeString } from '@udecode/plate-common';
import { useComputer } from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import { Result } from '@decipad/language-interfaces';
import { RemoteComputer } from '@decipad/remote-computer';

function getRunner(options: {
  integration: IntegrationTypes.IntegrationBlock['integrationType'];
  types: IntegrationTypes.IntegrationBlock['typeMappings'];
  notebookId: string;
  computer: RemoteComputer;
}): GenericContainerRunner {
  switch (options.integration.type) {
    case 'csv':
      return new URLRunner(options.integration.csvUrl, options.types, 'csv');
    case 'notion':
      return new URLRunner(options.integration.url, options.types, 'notion');
    case 'gsheets':
      const runner = new URLRunner(
        options.integration.spreadsheetUrl,
        options.types,
        'gsheets'
      );

      const url = new URL(options.integration.spreadsheetUrl);
      // data?url=googlehseeturl
      runner.setUrl(url.searchParams.get('url')!);
      runner.setProxy(url.origin + url.pathname);

      return runner;
    case 'mysql':
      return new URLRunner(options.integration.url, options.types, 'mysql');
    case 'codeconnection':
      return new CodeRunner(
        options.notebookId,
        options.computer,
        options.integration.code,
        options.types
      );
    default:
      throw new Error('NOT IMPLEMENTED');
  }
}

type UseIntegraionReturn = {
  onRefresh: () => void;

  result: Result.Result | undefined;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  const runner = useMemo(
    () =>
      getRunner({
        computer,

        integration: element.integrationType,
        types: element.typeMappings,
        notebookId,
      }),
    [computer, element.integrationType, element.typeMappings, notebookId]
  );

  const runIntegration = useCallback(async () => {
    const varName = getNodeString(element.children[0]);

    const res = await runner.import();
    if (res == null || res instanceof Error) {
      // TODO: Error handling
      return;
    }

    pushResultToComputer(computer, element.id, varName, res);
  }, [computer, element.children, element.id, runner]);

  useEffect(() => {
    const varName = getNodeString(element.children[0]);

    runIntegration();

    return () => {
      pushResultToComputer(computer, element.id, varName, undefined);
    };
  }, [computer, element.children, element.id, runIntegration]);

  const result = computer.getBlockIdResult$.use(element.id);

  return {
    onRefresh: runIntegration,
    result: result?.result,
  };
};
