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
import { useCallback, useEffect, useState } from 'react';
import { useCreateIntegration, useWorkspaceDatasets } from '../hooks';
import { ImportElementSource } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { useNotebookRoute } from '@decipad/routing';
import { IntegrationList } from './IntegrationList';
import { Close, HideMenu } from 'libs/ui/src/icons';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { ResultPreview } from './ResultPreview';
import { Connection } from './Connection';
import { createPortal } from 'react-dom';
import { generatedNames } from '@decipad/utils';
import { ConnectionProps, IntegrationProps } from './types';
import { PreviewActionsWrapper } from './styles';
import { IntegrationItem } from 'libs/ui/src/modules/integrations/IntegrationItem/IntegrationItem';
import { Dataset, TExecution } from '@decipad/interfaces';
import { useClientEvents } from '@decipad/client-events';
import { ThumbnailCsv } from 'libs/ui/src/icons/thumbnail-icons';
import { nanoid } from 'nanoid';
import { pushResultToComputer } from '@decipad/computer-utils';
import { RunnerFactoryParams, useRunner } from '../runners';
import { Runner } from '../runners/runner';

type ConcreteIntegrationProps = IntegrationProps & {
  onReset: () => void;

  connectionType: ImportElementSource;
  existingDataset: Dataset | undefined;
};

type IntegrationWithRunner = {
  runner: Runner<any, any>;
  onRun: () => void;
};

const PortalledPreview: FC<ConnectionProps> = ({
  varName,
  id,
  runner,
  onRun,
  onCreateColumnFormula,
  onChangeVarName,
  onChangeColumnName,
  onToggleHideColumn,
  hiddenColumns,
}) => {
  if (id == null) {
    return <EmptyDataSet />;
  }

  return (
    <ResultPreview
      id={id}
      name={varName}
      onChangeName={onChangeVarName}
      onChangeColumnType={(colName, type) => {
        runner.setColumnType(colName, type);
        onRun();
      }}
      hiddenColumns={hiddenColumns}
      onToggleHideColumn={onToggleHideColumn}
      onChangeColumnName={onChangeColumnName}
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
      {'isFirstHeaderRow' in runner.options.importer &&
        typeof runner.options.importer.isFirstHeaderRow === 'boolean' && (
          <div>
            <p>Use first row as header</p>
            <Toggle
              active={runner.options.importer.isFirstHeaderRow}
              onChange={(isFirstRowHeader) => {
                if (!('isFirstHeaderRow' in runner.options.importer)) return;
                // eslint-disable-next-line no-param-reassign
                runner.options.importer.isFirstHeaderRow = isFirstRowHeader;
                onRun();
              }}
            />
          </div>
        )}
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

  const [externalData, setExternalData] =
    useState<ConnectionProps['externalData']>(undefined);
  const [stage, setStage] = useState<ConnectionProps['stage']>(
    props.type === 'create' && existingDataset == null ? 'connect' : 'map'
  );

  const [blockId] = useState(nanoid());
  const [varName, setVarName] = useState(generatedNames());

  const [loading, setLoading] = useState(false);
  const [formulas, setFormulas] = useState<Array<[string, string]>>([]);
  const [hiddenColumns, setHiddenColumns] = useState<Array<string>>([]);

  const computer = useComputer();
  const runner = useRunner({
    notebookId,
    computer,
    name: varName,
    id: blockId,
    integration: props.type === 'create' ? undefined : props.integrationBlock,
    integrationType:
      props.type === 'create' ? (props.connectionType as any) : undefined,
    types: {},
    hiddenColumns: [],
  } as RunnerFactoryParams);

  const onCreateIntegration = useCreateIntegration(runner, props);

  useEffect(() => {
    runner.name = varName;
  }, [runner, varName]);

  useEffect(() => {
    if (type === 'edit') {
      runner.setTypes(props.integrationBlock.typeMappings);
      runner.import();
    }
  }, [type, runner, props.integrationBlock]);

  useEffect(() => {
    return () => {
      pushResultToComputer(computer, blockId, varName, undefined);
      computer.releaseExternalData(blockId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = useCallback(() => {
    if (queries.hasReachedLimit) return;

    onExecute([]);
    onExecute((v) => [...v, { status: 'run' }]);
    setLoading(true);

    runner.import().then(() => {
      setLoading(false);

      queries.incrementUsageWithBackend(workspaceId);

      onExecute((v) => [...v, { status: 'success', ok: true }]);
    });
  }, [queries, runner, workspaceId]);

  const connectionProps: ConnectionProps = {
    id: blockId,
    workspaceId,
    notebookId,

    connectionType,
    hiddenColumns,

    runner,
    onRun: run,

    externalData,
    setExternalData,

    stage,

    varName,

    info,
    onExecute,
    onChangeVarName: setVarName,

    onChangeColumnName(originalColumnName, desiredColumnName) {
      runner.renameColumn(originalColumnName, desiredColumnName);
      run();
    },

    onCreateColumnFormula(columnName, expression) {
      setFormulas((f) => [...f, [columnName, expression]]);
    },

    onToggleHideColumn(columnName) {
      if (hiddenColumns.some((c) => c === columnName)) {
        setHiddenColumns(hiddenColumns.filter((c) => c !== columnName));
      } else {
        setHiddenColumns([...hiddenColumns, columnName]);
      }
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
      const newTypes = runner.types;
      for (const column of hiddenColumns) {
        if (column in newTypes) {
          newTypes[column]!.isHidden = true;
        } else {
          newTypes[column] = { isHidden: true };
        }
      }

      runner.setTypes(newTypes);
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
          description={`Size: ${
            set.type === 'attachment'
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
