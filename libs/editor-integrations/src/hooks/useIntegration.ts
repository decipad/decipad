import { IntegrationTypes } from '@decipad/editor-types';
import { getNodeString } from '@udecode/plate-common';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useResponsiveRunner } from '../runners';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookRoute } from '@decipad/routing';
import { useRenameIntegration } from './useRenameIntegration';
import { debounce } from 'lodash';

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

  useRenameIntegration(runner, element);

  const onRefresh = useCallback(() => {
    setImportState({ type: 'loading-fetch' });
    return runner
      .import()
      .then(() => setImportState({ type: 'loaded' }))
      .catch((err: Error) =>
        setImportState({ type: 'error', message: err.message })
      );
  }, [runner]);

  // this might be the worst pr ever
  // cache is for future us
  //
  // const isValidResult = useCallback(() => {
  //  const result = computer.getBlockIdResult(element.id!);
  //
  //  return (
  //    result != null &&
  //    result.type === 'computer-result' &&
  //    result.result.type.kind !== 'pending'
  //  );
  // }, [computer, element.id]);
  useEffect(() => {
    debounce(onRefresh, 3000)();
  }, [onRefresh]);

  return {
    onRefresh,
    importState,
  };
};
