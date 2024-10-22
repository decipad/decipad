import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';
import { useRenameIntegration } from './useRenameIntegration';

const WAIT_FOR_RESULT_TO_LOAD = 3000;

type UseIntegraionReturn = {
  onRefresh: () => void;
  importState: State;
};

type State =
  | {
      type: 'unloaded';
    }
  | {
      type: 'loading-cache';
    }
  | {
      type: 'loading-fetch';
    }
  | {
      type: 'loaded';
    }
  | {
      type: 'error';
      message: string;
    };

export const useIntegration = (
  element: IntegrationTypes.IntegrationBlock
): UseIntegraionReturn => {
  const computer = useComputer();
  const [importState, setImportState] = useState<State>({ type: 'unloaded' });

  const { notebookId } = useNotebookRoute();

  const varName = useMemo(
    () => getNodeString(element.children[0]),
    [element.children]
  );

  const runner = useResponsiveRunner({
    id: element.id!,
    name: varName,
    integration: element,
    types: element.typeMappings,
    notebookId,
    computer,
    integrationType: undefined,
  });
  console.log({ runner });

  useRenameIntegration(runner, element);

  const onRefresh = useCallback(() => {
    console.log('REFRESHING');
    setImportState({ type: 'loading-fetch' });
    return runner
      .import()
      .then(() => setImportState({ type: 'loaded' }))
      .catch((err: Error) =>
        setImportState({ type: 'error', message: err.message })
      );
  }, [runner]);

  const isValidResult = useCallback(() => {
    const result = computer.getBlockIdResult(element.id!);

    return (
      result != null &&
      result.type === 'computer-result' &&
      result.result.type.kind !== 'pending'
    );
  }, [computer, element.id]);

  const firstTime = useRef(true);
  const waiting = useRef(false);
  const smartRefresh = useCallback(async () => {
    if (waiting.current) {
      return;
    }
    if (!firstTime.current) {
      onRefresh();
      return;
    }
    waiting.current = true;
    await computer.waitForTriedCache();
    if (isValidResult()) {
      console.log('GOOD CACHE!!!');
      waiting.current = false;
      firstTime.current = false;
      return;
    }
    console.log('BAD CACHE GET IN');
    firstTime.current = false;
    waiting.current = false;
    onRefresh();
  }, [onRefresh, computer, isValidResult]);

  useEffect(() => {
    smartRefresh();
  }, [smartRefresh]);

  return {
    onRefresh,
    importState,
  };
};
