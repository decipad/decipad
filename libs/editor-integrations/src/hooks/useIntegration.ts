import { IntegrationTypes } from '@decipad/editor-types';
import { useCallback, useEffect } from 'react';
import { pushResultToComputer } from '@decipad/live-connect';
import { getNodeString } from '@udecode/plate-common';
import { useComputer } from '@decipad/react-contexts';
import { Result } from '@decipad/language-interfaces';
import { useRunner } from '../runners';

type UseIntegraionReturn = {
  onRefresh: () => void;

  result: Result.Result | undefined;
};

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();

  const runner = useRunner(
    element.integrationType,
    element.typeMappings,
    element.isFirstRowHeader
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
