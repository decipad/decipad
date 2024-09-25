import {
  useResourceUsage,
  useNotebookMetaData,
  ExecutionContext,
  TExecution,
} from '@decipad/react-contexts';
import {
  EmptyDataSet,
  S,
  SelectIntegration,
  Toggle,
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
import { Close, HideMenu } from 'libs/ui/src/icons';
import { Result } from '@decipad/remote-computer';
import { useComputer, useLiveConnectionWorker } from '@decipad/editor-hooks';
import { Computer } from '@decipad/computer-interfaces';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { formatError } from '@decipad/format';
import { ResultPreview } from './ResultPreview';
import { Connection } from './Connection';
import { createPortal } from 'react-dom';
import { generatedNames } from '@decipad/utils';
import { IntegrationState } from './types';

type IntegrationProps = {
  workspaceId: string;
};

type ConcreteIntegrationProps = IntegrationProps & {
  connectionType: ImportElementSource;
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

type IntegrationWithRunner = {
  runner: GenericContainerRunner;
  onRun: () => void;
};

type IntegrationWithState = IntegrationState & IntegrationWithRunner;

const PortalledPreview: FC<IntegrationWithState> = ({
  varName,
  result,
  runner,
  onRun,
}) => {
  if (result == null) {
    return <EmptyDataSet />;
  }

  return (
    <ResultPreview
      result={result}
      name={varName}
      onChangeName={() => {
        /* TODO: wait for Alan to merge his PR. */
      }}
      onChangeColumnType={(index, type) => {
        runner.setTypeIndex(index, type);
        onRun();
      }}
      onToggleHideColumn={() => {
        // todo: also wait for Alan to merge his stuff.
      }}
      onChangeColumnName={() => {
        // todo: wait for Alan to merge his stuff.
      }}
    />
  );
};

const SidebarPreviewActions: FC<IntegrationWithRunner> = ({
  runner,
  onRun,
}) => {
  return (
    <div
      css={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        div: {
          display: 'flex',
          width: '100%',
          justifyContent: 'space-between',
        },
      }}
    >
      <div>
        <p>Use first row as header</p>
        <Toggle
          active={runner.getIsFirstRowHeader()}
          onChange={(isFirstRowHeader) => {
            runner.setIsFirstRowHeader(isFirstRowHeader);
            onRun();
          }}
        />
      </div>
    </div>
  );
};

const Preview: FC<IntegrationWithState> = (props) => {
  const isDataDrawerOpen = useNotebookWithIdState((s) => s.isDataDrawerOpen);

  if (!isDataDrawerOpen) {
    return null;
  }

  return (
    <>
      {props.stage === 'map' && <SidebarPreviewActions {...props} />}
      {createPortal(
        <PortalledPreview {...props} />,
        document.getElementById('integrations-portal')!
      )}
    </>
  );
};

export const ConcreteIntegration: FC<ConcreteIntegrationProps> = ({
  workspaceId,
  connectionType,
}) => {
  const popSidebar = useNotebookMetaData((s) => s.popSidebar);
  const { queries } = useResourceUsage();
  const [info, onExecute] = useState<Array<TExecution>>([]);

  useAnalytics();

  const { notebookId } = useNotebookRoute();

  const computer = useComputer();
  const runner = useRunner(notebookId, computer, connectionType);
  const [, setLoading] = useState(false);
  const [gen, setGen] = useState(-1);
  const lastGen = useRef(-1);

  const [externalData, setExternalData] =
    useState<IntegrationState['externalData']>(undefined);
  const [result, setResult] = useState<IntegrationState['result']>(undefined);
  const [stage, setStage] = useState<IntegrationState['stage']>('connect');
  const [varName, setVarName] = useState(generatedNames());

  // todo: merge the edit integration into here. But change this function.
  const onCreateIntegration = useCreateIntegration(runner);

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
          setResult(res);
        }
      }
      setLoading(false);
    },
    [gen, queries, workspaceId]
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

  const state: IntegrationState = {
    varName,
    result,
    externalData,
    stage,
    connectionType,
  };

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
        onBack={() => {
          if (stage === 'map') {
            setStage('connect');
          } else {
            popSidebar();
          }
        }}
        onContinue={() => {
          if (stage === 'connect') {
            setStage('map');
          } else {
            // create integration
            onCreateIntegration(state);
          }
        }}
        onClose={popSidebar}
      >
        <Connection
          stage={stage}
          type={connectionType}
          workspaceId={workspaceId}
          notebookId={notebookId}
          runner={runner}
          onRun={run}
          externalData={externalData}
          setExternalData={setExternalData}
        />
        <Preview {...state} onRun={run} runner={runner} />
      </WrapperIntegrationModalDialog>
    </ExecutionContext.Provider>
  );
};

const EmptyWrapper: FC<{ children: ReactNode }> = ({ children }) => {
  const [setSidebar, popSidebar] = useNotebookMetaData((s) => [
    s.setSidebar,
    s.popSidebar,
  ]);

  return (
    <S.IntegrationWrapper>
      <S.CloseIconWrapper>
        <div onClick={popSidebar}>
          <HideMenu />
        </div>
        <h2>Integrations</h2>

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
      connectionType={connectionType}
    />
  );
};
