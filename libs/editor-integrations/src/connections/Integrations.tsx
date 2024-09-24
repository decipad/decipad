import {
  useResourceUsage,
  useNotebookMetaData,
  ExecutionContext,
  TExecution,
} from '@decipad/react-contexts';
import {
  EmptyDataSet,
  IntegrationTabs,
  S,
  SelectIntegration,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAnalytics, useCreateIntegration } from '../hooks';
import { ImportElementSource } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { useNotebookRoute } from '@decipad/routing';
import { IntegrationList } from './IntegrationList';
import { Close } from 'libs/ui/src/icons';
import { Result } from '@decipad/remote-computer';
import { useComputer, useLiveConnectionWorker } from '@decipad/editor-hooks';
import { Computer } from '@decipad/computer-interfaces';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { formatError } from '@decipad/format';
import { ResultPreview } from './ResultPreview';
import {
  CreateIntegrationState,
  createInitialState,
  useCreateIntegrationState,
} from './createIntegrationState';
import { Connection } from './Connection';
import { createPortal } from 'react-dom';

type IntegrationProps = {
  workspaceId: string;
  initialState: CreateIntegrationState;
};

const useRunner = (
  notebookId: string,
  computer: Computer,
  connectionType: ImportElementSource
): GenericContainerRunner => {
  const worker = useLiveConnectionWorker();
  return useMemo(() => {
    switch (connectionType) {
      case 'csv':
      case 'gsheets':
        const r = new URLRunner(
          worker,
          undefined,
          undefined,
          connectionType,
          notebookId
        );
        r.setIsFirstRowHeader(true);

        return r;
      case 'notion':
      case 'mysql':
        return new URLRunner(
          worker,
          undefined,
          undefined,
          connectionType,
          notebookId
        );
      case 'codeconnection':
        return new CodeRunner(notebookId, computer, undefined);
      default:
        throw new Error('NOT IMPLEMENTED');
    }
  }, [connectionType, worker, notebookId, computer]);
};

export const ConcreteIntegration: FC<IntegrationProps> = ({
  workspaceId,
  initialState,
}) => {
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);
  const { queries } = useResourceUsage();
  const [info, onExecute] = useState<Array<TExecution>>([]);

  useAnalytics();

  const { notebookId } = useNotebookRoute();

  const computer = useComputer();
  const runner = useRunner(notebookId, computer, initialState.connectionType);
  const [, setLoading] = useState(false);
  const [gen, setGen] = useState(-1);
  const lastGen = useRef(-1);

  // todo: merge the edit integration into here. But change this function.
  const onCreateIntegration = useCreateIntegration(runner);

  const [state, dispatch] = useCreateIntegrationState(initialState);

  const resultListener = useCallback(
    ([err, res]: [err: Error | undefined, res: Result.Result | undefined]) => {
      if (err || res) {
        lastGen.current = gen;
        queries.incrementUsageWithBackend(workspaceId);
      }
      if (err) {
        onExecute((v) => [...v, { status: 'error', err }]);
      }
      if (res) {
        if (res.type.kind === 'type-error') {
          const error = formatError('en-US', res.type.errorCause);
          onExecute((v) => [...v, { status: 'error', err: error }]);
        } else {
          onExecute((v) => [...v, { status: 'success', ok: true }]);
          dispatch({ action: 'setResultPreview', result: res });
        }
      }
      setLoading(false);
    },
    [dispatch, gen, queries, workspaceId]
  );

  const reachedLimit = useMemo(() => queries.hasReachedLimit, [queries]);

  useEffect(() => {
    if (gen < 0 || gen <= lastGen.current || reachedLimit) return;

    onExecute([]);
    onExecute((v) => [...v, { status: 'run' }]);
    setLoading(true);
    const unsubscribe = runner.import(resultListener);

    return () => {
      (async () => {
        (await unsubscribe)();
      })();
    };
  }, [resultListener, runner, workspaceId, gen, reachedLimit]);

  const run = useCallback(() => {
    setGen((v) => v + 1);
  }, []);

  return (
    <ExecutionContext.Provider value={{ info, onExecute }}>
      <WrapperIntegrationModalDialog
        title="Connect to your data"
        infoPanel={
          <UpgradeWarningBlock
            type="queries"
            variant="block"
            workspaceId={workspaceId}
          />
        }
        tabs={
          <IntegrationTabs
            tabStage={state.stage}
            onTabClick={(stage) => dispatch({ action: 'set-stage', stage })}
          />
        }
        onBack={() => {
          if (state.stage === 'map') {
            dispatch({ action: 'back' });
          } else {
            setSidebar({ type: 'closed' });
          }
        }}
        onContinue={() => {
          if (state.stage === 'connect') {
            dispatch({ action: 'continue' });
          } else {
            // create integration
            onCreateIntegration(state);
          }
        }}
        onClose={() => setSidebar({ type: 'closed' })}
      >
        <Connection
          type={initialState.connectionType}
          workspaceId={workspaceId}
          notebookId={notebookId}
          runner={runner}
          onRun={run}
          externalData={state.externalData}
          setExternalData={(externalData) =>
            dispatch({ action: 'setExternalData', externalData })
          }
        />
        {createPortal(
          state.result == null ? (
            <EmptyDataSet />
          ) : (
            <ResultPreview
              result={state.result}
              name={state.varName}
              onChangeName={(varName) =>
                dispatch({ action: 'set-var-name', varName })
              }
              onChangeColumnType={(index, type) => {
                runner.setTypeIndex(index, type);
                run();
              }}
              isFirstRowHeader={runner.getIsFirstRowHeader()}
              setFirstRowHeader={(v) => {
                runner.setIsFirstRowHeader(v);
                run();
              }}
              onToggleHideColumn={() => {
                // todo: also wait for Alan to merge his stuff.
              }}
              onChangeColumnName={() => {
                // todo: wait for Alan to merge his stuff.
              }}
            />
          ),
          document.getElementById('integrations-portal')!
        )}
      </WrapperIntegrationModalDialog>
    </ExecutionContext.Provider>
  );
};

const EmptyWrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  return (
    <S.IntegrationWrapper>
      <S.CloseIconWrapper>
        <div onClick={() => setSidebar({ type: 'closed' })}>
          <Close />
        </div>
      </S.CloseIconWrapper>
      {children}
    </S.IntegrationWrapper>
  );
};

const useOpenDataDrawer = (): void => {
  const [onSetIntegration, onSetHeight, onCloseDataDrawer] =
    useNotebookWithIdState(
      (s) => [s.setIntegration, s.setHeight, s.closeDataDrawer] as const
    );

  useEffect(() => {
    onSetIntegration();
    onSetHeight(500);

    return onCloseDataDrawer;
  }, [onSetIntegration, onSetHeight, onCloseDataDrawer]);
};

/**
 * Entry component for creating a new integration.
 */
export const Integrations: FC<{ workspaceId: string }> = ({ workspaceId }) => {
  const [connectionType, setConnectionType] = useState<
    ImportElementSource | undefined
  >(undefined);

  useOpenDataDrawer();

  if (connectionType == null) {
    return (
      <EmptyWrapper>
        <SelectIntegration
          integrations={IntegrationList}
          onSelectIntegration={setConnectionType}
        />
      </EmptyWrapper>
    );
  }

  return (
    <ConcreteIntegration
      workspaceId={workspaceId}
      initialState={createInitialState(connectionType)}
    />
  );
};
