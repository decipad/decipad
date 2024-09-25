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
import { ImportElementSource, IntegrationTypes } from '@decipad/editor-types';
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
import { assert, generatedNames } from '@decipad/utils';
import { IntegrationProps, IntegrationState } from './types';
import { PreviewActionsWrapper } from './styles';

type ConcreteIntegrationProps = IntegrationProps & {
  connectionType: ImportElementSource;
};

const useRunner = (
  notebookId: string,
  computer: Computer,
  connectionType: ImportElementSource,
  existingIntegration: IntegrationTypes.IntegrationBlock | undefined
): GenericContainerRunner => {
  const worker = useLiveConnectionWorker();
  return useMemo(() => {
    function getRunner() {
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

          if (existingIntegration != null) {
            assert(
              existingIntegration.integrationType.type === 'csv' ||
                existingIntegration.integrationType.type === 'gsheets'
            );
            if (existingIntegration.integrationType.type === 'gsheets') {
              r.setUrl(existingIntegration.integrationType.spreadsheetUrl);
            } else {
              r.setUrl(existingIntegration.integrationType.csvUrl);
            }
          }

          return r;
        case 'notion':
        case 'mysql':
          const rr = new URLRunner(
            worker,
            undefined,
            undefined,
            connectionType,
            notebookId
          );

          if (existingIntegration != null) {
            assert(
              existingIntegration.integrationType.type === 'notion' ||
                existingIntegration.integrationType.type === 'mysql'
            );
            if (existingIntegration.integrationType.type === 'notion') {
              rr.setUrl(existingIntegration.integrationType.notionUrl);
            } else {
              rr.setUrl(existingIntegration.integrationType.url);
              rr.setQuery(existingIntegration.integrationType.query);
            }
          }

          return rr;
        case 'codeconnection':
          const codeRunner = new CodeRunner(notebookId, computer, undefined);
          if (existingIntegration != null) {
            assert(
              existingIntegration.integrationType.type === 'codeconnection'
            );
            codeRunner.code = existingIntegration.integrationType.code;
          }

          return codeRunner;
        default:
          throw new Error('NOT IMPLEMENTED');
      }
    }

    const runner = getRunner();
    if (existingIntegration != null) {
      runner.setIsFirstRowHeader(existingIntegration.isFirstRowHeader);
      runner.setTypes(existingIntegration.typeMappings);
    }

    return runner;
  }, [existingIntegration, connectionType, worker, notebookId, computer]);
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
    <PreviewActionsWrapper>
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
    </PreviewActionsWrapper>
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

export const ConcreteIntegration: FC<ConcreteIntegrationProps> = (props) => {
  const { type, workspaceId, connectionType } = props;
  const popSidebar = useNotebookMetaData((s) => s.popSidebar);
  const { queries } = useResourceUsage();
  const [info, onExecute] = useState<Array<TExecution>>([]);

  useAnalytics();

  const { notebookId } = useNotebookRoute();

  const computer = useComputer();
  const runner = useRunner(
    notebookId,
    computer,
    connectionType,
    props.type === 'create' ? undefined : props.integrationBlock
  );
  const [, setLoading] = useState(false);
  const [gen, setGen] = useState(-1);
  const lastGen = useRef(-1);

  const [externalData, setExternalData] =
    useState<IntegrationState['externalData']>(undefined);
  const [result, setResult] = useState<IntegrationState['result']>(undefined);
  const [stage, setStage] = useState<IntegrationState['stage']>(
    props.type === 'create' ? 'connect' : 'map'
  );
  const [varName, setVarName] = useState(generatedNames());

  // todo: merge the edit integration into here. But change this function.
  const onCreateIntegration = useCreateIntegration(runner, props);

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

  const hasRan = useRef(false);

  useEffect(() => {
    if (props.type !== 'edit' || hasRan.current) {
      return;
    }

    hasRan.current = true;
    run();
  }, [props.type, run]);

  const state: IntegrationState = {
    varName,
    result,
    externalData,
    stage,
    connectionType,
  };

  const onBack = () => {
    if (type === 'create') {
      if (stage === 'map') {
        setStage('connect');
      } else {
        popSidebar();
      }
    } else {
      throw new Error('Unreachable');
    }
  };

  const onContinue = () => {
    if (type === 'create' && stage === 'connect') {
      setStage('map');
    } else {
      onCreateIntegration(state);
    }
  };

  return (
    <ExecutionContext.Provider value={{ info, onExecute }}>
      <WrapperIntegrationModalDialog
        mode={type}
        title="Connect to your data"
        infoPanel={
          <UpgradeWarningBlock
            type="queries"
            variant="block"
            workspaceId={workspaceId}
          />
        }
        onBack={onBack}
        onContinue={onContinue}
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
export const Integrations: FC<IntegrationProps> = (props) => {
  const [connectionType, setConnectionType] = useState<
    ImportElementSource | undefined
  >(props.type === 'edit' ? props.connectionType : undefined);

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

  return <ConcreteIntegration {...props} connectionType={connectionType} />;
};
