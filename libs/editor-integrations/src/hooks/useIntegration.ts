import { IntegrationTypes } from '@decipad/editor-types';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { useCallback, useEffect, useMemo } from 'react';
import { pushResultToComputer } from '@decipad/live-connect';
import { getNodeString } from '@udecode/plate-common';
import {
  useComputer,
  useConnectionStore,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { notebooks, useRouteParams } from '@decipad/routing';
import { Result } from '@decipad/language-interfaces';

function getRunner(options: {
  integration: IntegrationTypes.IntegrationBlock['integrationType'];
  types: IntegrationTypes.IntegrationBlock['typeMappings'];
  notebookId: string;
}): GenericContainerRunner {
  switch (options.integration.type) {
    case 'csv':
      return new URLRunner(options.integration.csvUrl, options.types);
    case 'codeconnection':
      return new CodeRunner(
        options.notebookId,
        options.integration.code,
        options.types
      );
    default:
      throw new Error('NOT IMPLEMENTED');
  }
}

type UseIntegraionReturn = {
  onRefresh: () => void;
  onEdit: () => void;

  result: Result.Result | undefined;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  const showSidebar = useNotebookMetaData((s) => s.setSidebar);

  const runner = useMemo(
    () =>
      getRunner({
        integration: element.integrationType,
        types: element.typeMappings,
        notebookId,
      }),
    [element.integrationType, element.typeMappings, notebookId]
  );

  const runIntegration = useCallback(async () => {
    const varName = getNodeString(element.children[0]);

    const res = await runner.import();
    if (res == null) {
      // TODO: Error handling
      return;
    }

    pushResultToComputer(computer, element.id, varName, res);
  }, [computer, element.children, element.id, runner]);

  const showView = useCallback(() => {
    const store = useConnectionStore.getState();
    const varName = getNodeString(element.children[0]);

    store.Set({
      varName,
      stage: 'map',
      rawResult: runner.getRawResult(),
      resultPreview: runner.getLatestResult(),
      connectionType: element.integrationType.type,
      existingIntegration: element.id,
      existingIntegrationOptions: element,
    });

    showSidebar('integrations');
  }, [element, runner, showSidebar]);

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
    onEdit: showView,
    result: result?.result,
  };
};
