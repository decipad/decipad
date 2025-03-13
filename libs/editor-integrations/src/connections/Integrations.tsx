import { useNotebookMetaData } from '@decipad/react-contexts';
import {
  Button,
  S,
  SearchFieldWithDropdown,
  SelectIntegration,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import type { FC, ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useDataLake, useWorkspaceDatasets } from '../hooks';
import { ImportElementSource } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { IntegrationList } from './IntegrationList';
import { ArrowBack2, Close, MagnifyingGlass } from 'libs/ui/src/icons';
import { useComputer } from '@decipad/editor-hooks';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { Connection } from './Connection';
import {
  ConcreteIntegrationProps,
  IntegrationProps,
} from './types';
import {
  AllServicesWrapper,
  DataDrawerButtonWrapper,
} from './styles';
import { Dataset } from '@decipad/interfaces';
import { useConcreteIntegration } from './useCreateIntegration';
import { DataSets } from './DataSets';

type DataDrawerButtonProps = {
  type: 'create' | 'edit';
  canContinue?: boolean;
  onContinue: () => void;
  onBack: () => void;
};

const DataDrawerButtons: FC<DataDrawerButtonProps> = ({
  type,
  onContinue,
  canContinue,
}) => {
  switch (type) {
    case 'create':
      return (
        <DataDrawerButtonWrapper>
          <Button
            type="primary"
            onClick={onContinue}
            disabled={!(canContinue ?? true)}
            testId="integration-modal-continue"
          >
            Add
          </Button>
        </DataDrawerButtonWrapper>
      );
    case 'edit':
      return (
        <DataDrawerButtonWrapper>
          <Button
            type="primary"
            onClick={onContinue}
            disabled={!(canContinue ?? true)}
            testId="integration-modal-continue"
          >
            Save
          </Button>
        </DataDrawerButtonWrapper>
      );
  }
};

const ConcreteIntegration: FC<ConcreteIntegrationProps & { portalId: string }> = (props) => {
  const { connectionProps, onContinue } = useConcreteIntegration(props);

  useOpenDataDrawer();
  const computer = useComputer();
  const result = computer.getBlockIdResult$.use(connectionProps.id);

  const lastLog = connectionProps.info.at(-1);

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
      onClose={props.onReset}
      onBack={props.onReset}
    >
      <Connection {...connectionProps} portalId={props.portalId} />
      <DataDrawerButtons
        canContinue={
          lastLog?.status !== 'run' &&
          lastLog?.status !== 'error' &&
          lastLog?.status !== 'warning' &&
          result?.type === 'computer-result' &&
          result.result.type.kind !== 'pending'
        }
        onBack={props.onReset}
        type={props.type}
        onContinue={onContinue}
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
        <Button type="minimal" onClick={popSidebar}>
          <ArrowBack2 />
        </Button>
        <h2>Integrations</h2>
        <span />
        <Button type="minimal" onClick={() => setSidebar({ type: 'closed' })}>
          <Close />
        </Button>
      </S.CloseIconWrapper>
      <main>{children}</main>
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

/**
 * Entry component for creating a new integration.
 * @deprecated
 */
export const Integrations: FC<IntegrationProps & { portalId: string }> = (props) => {
  const [connectionType, setConnectionType] = useState<
    ImportElementSource | undefined
  >(props.type === 'edit' ? props.connectionType : undefined);

  const [existingDataset, setExistingDataset] = useState<Dataset | undefined>(
    undefined
  );

  const [search, setSearch] = useState('');
  const [setSidebar] = useNotebookMetaData((s) => [s.setSidebar]);

  const { dataLake } = useDataLake(props.workspaceId, {
    staleTimeMs: 1000 * 5,
  });

  const integrations = useMemo(
    () =>
      IntegrationList.filter(
        (i) =>
          search.length === 0 || i.title.toLowerCase().indexOf(search) !== -1
      ).filter((i) => i.type !== 'datalake' || dataLake != null),
    [search, dataLake]
  );

  const dataSets = useWorkspaceDatasets(props.workspaceId);
  const filteredDataSets = useMemo(
    () =>
      dataSets.filter(
        (set) =>
          search.length === 0 ||
          (set.type === 'attachment' ? set.dataset.fileName : set.dataset.name)
            .toLowerCase()
            .indexOf(search) !== -1
      ),
    [dataSets, search]
  );

  if (connectionType == null) {
    return (
      <EmptyWrapper>
        <SearchFieldWithDropdown
          searchTerm={search}
          onSearchChange={(newValue) => {
            setSearch(newValue.toLocaleLowerCase());
          }}
          placeholder={'Search'}
          icon={<MagnifyingGlass />}
        />
        {filteredDataSets.length > 0 && (
          <DataSets
            dataSets={filteredDataSets}
            onSelectDataset={(dataset) => {
              setExistingDataset(dataset);

              // Currently the only one we support.
              setConnectionType('csv');
            }}
          />
        )}
        {integrations.length > 0 && (
          <AllServicesWrapper>
            <p>All services</p>
            <SelectIntegration
              integrations={integrations}
              onSelectIntegration={(type) => {
                setExistingDataset(undefined);
                setConnectionType(type);
              }}
            />
          </AllServicesWrapper>
        )}
        {integrations.length + filteredDataSets.length === 0 && (
          <p>No integrations found!</p>
        )}
      </EmptyWrapper>
    );
  }

  return (
    <ConcreteIntegration
      {...props}
      onReset={() => {
        setExistingDataset(undefined);
        setConnectionType(undefined);
        setSidebar({ type: 'integrations' });
      }}
      connectionType={connectionType}
      existingDataset={existingDataset}
    />
  );
};
