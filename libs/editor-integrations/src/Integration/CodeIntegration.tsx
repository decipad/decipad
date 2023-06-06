/* eslint-disable no-param-reassign */
import { useCallback, useEffect } from 'react';
import { IntegrationTypes } from '@decipad/editor-types';
import { pushResultToComputer } from '@decipad/live-connect';
import {
  useCodeConnectionStore,
  useComputer,
  useConnectionStore,
} from '@decipad/react-contexts';
import type { ResultMessageType } from '@decipad_org/safejs';
import { MaybeResultFromWorker } from '../utils';
import { useWorker } from '../hooks';
import { useIntegrationContext } from '.';
import { Result } from '@decipad/computer';
import { produce } from '@decipad/utils';

interface CodeIntegrationProps {
  id: string;
  varName: string;
  typeMappings: IntegrationTypes.IntegrationBlock['typeMappings'];
  blockOptions: IntegrationTypes.CodeBlockIntegration;
}

/**
 * Code block integration, child of the regular IntegrationBlock
 * This component handles the execution of user code, and also
 * pushing it to the computer.
 */
export const CodeIntegration = function CodeIntegration({
  typeMappings,
  blockOptions,
  id,
  varName,
}: CodeIntegrationProps) {
  const computer = useComputer();
  const observable = useIntegrationContext();

  const store = useConnectionStore();
  const codeStore = useCodeConnectionStore();

  useEffect(() => {
    const result = MaybeResultFromWorker(blockOptions.latestResult);
    if (!result) return;

    let currentResult = result as Result.Result<'materialized-table'>;

    typeMappings.forEach((type, i) => {
      if (!type) return;
      currentResult = produce(currentResult, (draftState) => {
        // TODO: Types are slightly off (it wants series and dropdowns etc...)
        // @ts-ignore
        draftState.type.columnTypes[i] = type;
      });
    });

    pushResultToComputer(computer, id, varName, currentResult as Result.Result);
  }, [computer, blockOptions.latestResult, id, varName, typeMappings]);

  useEffect(() => {
    return () => {
      pushResultToComputer(computer, id, varName, undefined);
    };
  }, [computer, id, varName]);

  const worker = useWorker(
    useCallback(
      (msg: ResultMessageType) => {
        const result = MaybeResultFromWorker(msg.result);
        let currentResult = result as Result.Result<'materialized-table'>;

        typeMappings.forEach((type, i) => {
          if (!type) return;
          currentResult = produce(currentResult, (draftState) => {
            // TODO: Types are slightly off (it wants series and dropdowns etc...)
            // @ts-ignore
            draftState.type.columnTypes[i] = type;
          });
        });
        if (result) {
          pushResultToComputer(
            computer,
            id,
            varName,
            currentResult as Result.Result
          );
        }
      },
      [computer, id, varName, typeMappings]
    ),
    useCallback((e) => console.error(e), [])
  );

  // REFACTOR: Depending on store and codeStore is inefficient and clunky.
  useEffect(() => {
    const sub = observable?.subscribe((action) => {
      switch (action) {
        case 'refresh':
          worker?.execute(blockOptions.code);
          break;
        case 'show-source': {
          store.abort();
          store.setConnectionType('codeconnection');
          store.setStage('connect');
          store.setExistingIntegration(id);
          store.setAllTypeMapping(typeMappings);
          codeStore.setCode(blockOptions.code);
          store.changeOpen(true);
          break;
        }
      }
    });
    return () => {
      sub?.unsubscribe();
    };
  }, [
    observable,
    blockOptions.code,
    worker,
    store,
    codeStore,
    id,
    typeMappings,
  ]);

  return null;
};
