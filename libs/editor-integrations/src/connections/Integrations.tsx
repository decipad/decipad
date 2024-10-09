import { useNotebookMetaData } from '@decipad/react-contexts';
import {
  Button,
  ContentEditableInput,
  EmptyDataSet,
  LiveCode,
  S,
  SelectIntegration,
  Toggle,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useWorkspaceDatasets } from '../hooks';
import { ImportElementSource } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { IntegrationList } from './IntegrationList';
import { Close, HideMenu } from 'libs/ui/src/icons';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { ResultPreview } from './ResultPreview';
import { Connection } from './Connection';
import { createPortal } from 'react-dom';
import {
  ConcreteIntegrationProps,
  ConnectionProps,
  IntegrationProps,
} from './types';
import {
  ActiveDataSetsWrapper,
  AllServicesParagraph,
  DataDrawerButtonWrapper,
  PreviewActionsWrapper,
} from './styles';
import { IntegrationItem } from 'libs/ui/src/modules/integrations/IntegrationItem/IntegrationItem';
import { Dataset } from '@decipad/interfaces';
import { ThumbnailCsv } from 'libs/ui/src/icons/thumbnail-icons';
import { useConcreteIntegration } from './useCreateIntegration';

type DataDrawerButtonProps = {
  type: 'create' | 'edit';
  onContinue: () => void;
  onBack: () => void;
};

const DataDrawerButtons: FC<DataDrawerButtonProps> = ({
  type,
  onContinue,
  onBack,
}) => {
  switch (type) {
    case 'create':
      return (
        <DataDrawerButtonWrapper>
          <div>
            <Button
              type="primary"
              onClick={onContinue}
              testId="integration-modal-continue"
            >
              Continue
            </Button>
          </div>
          <div>
            <Button type="tertiaryAlt" onClick={onBack}>
              Back
            </Button>
          </div>
        </DataDrawerButtonWrapper>
      );
    case 'edit':
      return (
        <DataDrawerButtonWrapper>
          <div>
            <Button
              type="primary"
              onClick={onContinue}
              testId="integration-modal-continue"
            >
              Save
            </Button>
          </div>
        </DataDrawerButtonWrapper>
      );
  }
};

const PortalledDataDrawerButtons: FC<DataDrawerButtonProps> = (props) => {
  const isDataDrawerOpen = useNotebookWithIdState((s) => s.isDataDrawerOpen);

  if (!isDataDrawerOpen) {
    return null;
  }

  return createPortal(
    <DataDrawerButtons {...props} />,
    document.getElementById('data-drawer-content')!
  );
};

const PortalledPreview: FC<ConnectionProps> = ({
  varName,
  id,
  type,
  runner,
  onRun,
  onChangeVarName,
  onChangeColumnName,
  onToggleHideColumn,
  hiddenColumns,
  stage,
}) => {
  const computer = useComputer();
  const res = computer.getBlockIdResult$.use(id);

  console.log('runner', runner);
  if (
    (runner.type === 'code' || runner.type == 'mySql') &&
    stage === 'connect'
  ) {
    return null;
  }

  if (res == null || id == null) {
    return <EmptyDataSet />;
  }

  return (
    <ResultPreview
      varNameInput={
        type === 'create' && (
          <LiveCode type="table" meta={[]}>
            <ContentEditableInput value={varName} onChange={onChangeVarName} />
          </LiveCode>
        )
      }
      id={id}
      onChangeColumnType={(colName, t) => {
        runner.setColumnType(colName, t);
        onRun();
      }}
      hiddenColumns={hiddenColumns}
      onToggleHideColumn={onToggleHideColumn}
      onChangeColumnName={onChangeColumnName}
      onChangeVariableType={(t) => {
        runner.setColumnType(varName, t);
        onRun();
      }}
    />
  );
};

const SidebarPreviewActions: FC<ConnectionProps> = ({
  runner,
  onRun,
  stage,
}) => {
  if (stage !== 'map') {
    return null;
  }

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
                runner.setOptions({
                  importer: { isFirstHeaderRow: isFirstRowHeader },
                });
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

  if (!isDataDrawerOpen) {
    return null;
  }

  return (
    <>
      <SidebarPreviewActions {...props} />
      {createPortal(
        <PortalledPreview {...props} />,
        document.getElementById('data-drawer-content')!
      )}
    </>
  );
};

const ConcreteIntegration: FC<ConcreteIntegrationProps> = (props) => {
  const { onClose, connectionProps, onContinue, onBack } =
    useConcreteIntegration(props);

  useOpenDataDrawer();

  return (
    <WrapperIntegrationModalDialog
      title="Connect to your data"
      infoPanel={
        <UpgradeWarningBlock
          type="queries"
          variant="block"
          workspaceId={props.workspaceId}
        />
      }
      onClose={onClose}
    >
      <Connection {...connectionProps} />
      <Preview {...connectionProps} />
      <PortalledDataDrawerButtons
        type={props.type}
        onContinue={onContinue}
        onBack={onBack}
      />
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
    <ActiveDataSetsWrapper>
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
    </ActiveDataSetsWrapper>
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

            // Currently the only one we support.
            setConnectionType('csv');
          }}
        />
        <AllServicesParagraph>All services</AllServicesParagraph>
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
