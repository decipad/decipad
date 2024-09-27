import { useResourceUsage, useNotebookMetaData } from '@decipad/react-contexts';
import {
  cssVar,
  EmptyDataSet,
  p14Regular,
  S,
  SelectIntegration,
  Toggle,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCreateIntegration, useWorkspaceDatasets } from '../hooks';
import { ImportElementSource, IntegrationTypes } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { CSVRunner, CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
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
import { assert, assertInstanceOf, generatedNames } from '@decipad/utils';
import { ConnectionProps, IntegrationProps } from './types';
import { PreviewActionsWrapper } from './styles';
import { IntegrationItem } from 'libs/ui/src/modules/integrations/IntegrationItem/IntegrationItem';
import { Dataset, TExecution } from '@decipad/interfaces';
import { useClientEvents } from '@decipad/client-events';
import { ThumbnailCsv } from 'libs/ui/src/icons/thumbnail-icons';

type ConcreteIntegrationProps = IntegrationProps & {
  onReset: () => void;

  connectionType: ImportElementSource;
  existingDataset: Dataset | undefined;
};

const useRunner = (
  notebookId: string,
  computer: Computer,
  name: string,
  id: string,
  connectionType: ImportElementSource,
  existingIntegration: IntegrationTypes.IntegrationBlock | undefined
): GenericContainerRunner => {
  const worker = useLiveConnectionWorker();
  return useMemo(() => {
    function getRunner() {
      switch (connectionType) {
        case 'csv':
          const csv = new CSVRunner(name, id, undefined, undefined, notebookId);
          csv.setIsFirstRowHeader(true);

          if (existingIntegration != null) {
            assert(
              existingIntegration.integrationType.type === 'csv'
            );
            csv.setUrl(existingIntegration.integrationType.csvUrl);
          }

          return csv;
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
              existingIntegration.integrationType.type === 'gsheets'
            );
            r.setUrl(existingIntegration.integrationType.spreadsheetUrl);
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
          const codeRunner = new CodeRunner(notebookId, computer, name, id, undefined);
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

const PortalledPreview: FC<ConnectionProps> = ({
  varName,
  id,
  runner,
  onRun,
  onCreateColumnFormula,
}) => {
  if (id == null) {
    return <EmptyDataSet />;
  }

  return (
    <ResultPreview
      id={id}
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
      onCreateColumnFormula={onCreateColumnFormula}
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

const Preview: FC<ConnectionProps> = (props) => {
  const isDataDrawerOpen = useNotebookWithIdState((s) => s.isDataDrawerOpen);

  if (!isDataDrawerOpen || props.stage !== 'map') {
    return null;
  }

  return (
    <>
      <SidebarPreviewActions {...props} />
      {createPortal(
        <PortalledPreview {...props} />,
        document.getElementById('integrations-portal')!
      )}
    </>
  );
};

type UseConcreteIntegrationReturn = {
  onContinue: () => void;
  onBack: () => void;
  onClose: () => void;

  type: 'create' | 'edit';
  stage: 'connect' | 'map';

  connectionProps: ConnectionProps;
};

const useConcreteIntegration = (
  props: ConcreteIntegrationProps
): UseConcreteIntegrationReturn => {
  const { type, workspaceId, connectionType, existingDataset, onReset } = props;
  const popSidebar = useNotebookMetaData((s) => s.popSidebar);
  const { queries } = useResourceUsage();
  const [info, onExecute] = useState<Array<TExecution>>([]);

  const { notebookId } = useNotebookRoute();

  const track = useClientEvents();

  useEffect(() => {
    track({
      segmentEvent: {
        type: 'action',
        action: 'Notebook Integrations Modal Viewed',
        props: {
          integration_type: connectionType as any,
          analytics_source: 'backend',
        },
      },
    });
  }, [connectionType, track]);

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
    useState<ConnectionProps['externalData']>(undefined);
  const [result, setResult] = useState<ConnectionProps['result']>(undefined);
  const [stage, setStage] = useState<ConnectionProps['stage']>(
    props.type === 'create' && existingDataset == null ? 'connect' : 'map'
  );
  const [varName, setVarName] = useState(generatedNames());
  const [formulas, setFormulas] = useState<Array<[string, string]>>([]);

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
  useEffect(() => {
    runner.setName(varName);
  }, [runner, varName]);
  useEffect(() => {
    return () => {
      pushResultToComputer(computer, blockId, varName, undefined);
      computer.releaseExternalData(blockId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (gen < 0 || gen <= lastGen.current || queries.hasReachedLimit) return;

    onExecute([]);
    onExecute((v) => [...v, { status: 'run' }]);
    setLoading(true);

    return () => {
      (async () => {
        (await unsubscribe)();
      })();
    };
  }, [resultListener, runner, workspaceId, gen, queries.hasReachedLimit]);

  if (res instanceof Error) {
    onExecute((v) => [...v, { status: 'error', err: blockId }]);
    return;
  }

  if (res) {
    queries.incrementUsageWithBackend(workspaceId);
  }

  onExecute((v) => [...v, { status: 'success', ok: true }]);
});
  }, [blockId, queries, reachedLimit, runner, workspaceId]);

const hasRan = useRef(false);

useEffect(() => {
  if ((type !== 'edit' && existingDataset == null) || hasRan.current) {
    return;
  }

  hasRan.current = true;
  if (existingDataset) {
    assertInstanceOf(runner, URLRunner);
    assert(existingDataset.type === 'attachment');

    runner.setResourceName(existingDataset.dataset.fileName);
    runner.setUrl(existingDataset.dataset.url);
  }

  run();
}, [existingDataset, run, runner, type]);

const connectionProps: ConnectionProps = {
  workspaceId,
  notebookId,

  connectionType,

  runner,
  onRun: run,

  externalData,
  setExternalData,

  stage,

  varName,
  result,

  info,
  onExecute,

  onCreateColumnFormula(columnName, expression) {
    setFormulas((f) => [...f, [columnName, expression]]);
  },
};

const onBack = () => {
  if (type === 'create') {
    if (stage === 'map' && existingDataset == null) {
      setStage('connect');
    } else {
      onReset();
    }
  } else {
    throw new Error('Unreachable');
  }
};

const onContinue = () => {
  if (type === 'create' && stage === 'connect' && existingDataset == null) {
    setStage('map');
  } else {
    onCreateIntegration(connectionProps);
  }
};

return {
  type,
  stage,
  onBack,
  onContinue,
  onClose: popSidebar,
  connectionProps,
};
};

const ConcreteIntegration: FC<ConcreteIntegrationProps> = (props) => {
  const { onContinue, onBack, onClose, type, connectionProps } =
    useConcreteIntegration(props);

  useOpenDataDrawer();

  return (
    <WrapperIntegrationModalDialog
      mode={type}
      title="Connect to your data"
      infoPanel={
        <UpgradeWarningBlock
          type="queries"
          variant="block"
          workspaceId={props.workspaceId}
        />
      }
      onBack={onBack}
      onContinue={onContinue}
      onClose={onClose}
    >
      <Connection {...connectionProps} />
      <Preview {...connectionProps} />
    </WrapperIntegrationModalDialog>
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
  const [onSetIntegration, onSetHeight, onCloseDataDrawer, isClosing] =
    useNotebookWithIdState(
      (s) =>
        [s.setIntegration, s.setHeight, s.closeDataDrawer, s.isClosing] as const
    );

  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  useEffect(() => {
    if (isClosing) {
      setSidebar({ type: 'closed' });
    }
  }, [isClosing, setSidebar]);

  useEffect(() => {
    onSetIntegration();
    onSetHeight(500);

    return onCloseDataDrawer;
  }, [onSetIntegration, onSetHeight, onCloseDataDrawer]);
};

const ActiveDataSets: FC<{
  workspaceId: string;
  onSelectDataset: (_dataset: Dataset) => void;
}> = ({ workspaceId, onSelectDataset }) => {
  const dataSets = useWorkspaceDatasets(workspaceId);

  if (dataSets.length === 0) {
    return null;
  }

  return (
    <div
      css={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        'p:first-child': {
          ...p14Regular,
          color: cssVar('textDisabled'),
        },
      }}
    >
      <p>Active Datasets</p>
      {dataSets.map((set) => (
        <IntegrationItem
          icon={<ThumbnailCsv />}
          title={
            set.type === 'attachment' ? set.dataset.fileName : set.dataset.name
          }
          onClick={() => onSelectDataset(set)}
          description={`Size: ${set.type === 'attachment'
            ? Math.round(set.dataset.fileSize / 100_000) / 10
            : '0'
            }MB`}
        />
      ))}
    </div>
  );
};

/**
 * Entry component for creating a new integration.
 */
export const Integrations: FC<IntegrationProps> = (props) => {
  const [connectionType, setConnectionType] = useState<
    ImportElementSource | undefined
  >(props.type === 'edit' ? props.connectionType : undefined);
  const [existingDataset, setExistingDataset] = useState<Dataset | undefined>(
    undefined
  );

  if (connectionType == null) {
    return (
      <EmptyWrapper>
        <ActiveDataSets
          workspaceId={props.workspaceId}
          onSelectDataset={(dataset) => {
            setExistingDataset(dataset);
            // For now, this is the only one that can be attached.
            setConnectionType('csv');
          }}
        />
        <p
          css={{ ...p14Regular, width: '100%', color: cssVar('textDisabled') }}
        >
          All services
        </p>
        <SelectIntegration
          integrations={IntegrationList}
          onSelectIntegration={setConnectionType}
        />
      </EmptyWrapper>
    );
  }

  return (
    <ConcreteIntegration
      {...props}
      onReset={() => setConnectionType(undefined)}
      connectionType={connectionType}
      existingDataset={existingDataset}
    />
  );
};
