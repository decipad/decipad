import {
  getConnectionDisplayLabel,
  useConnectionStore,
  useResourceUsage,
  useNotebookMetaData,
  ExecutionContext,
  TExecution,
  useComputer,
} from '@decipad/react-contexts';
import {
  S,
  SelectIntegration,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useAnalytics,
  useCreateIntegration,
  useIntegrationScreenFactory,
  useResetState,
} from '../hooks';
import { MyEditor } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { notebooks, useRouteParams } from '@decipad/routing';
import { IntegrationList } from './IntegrationList';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Close } from 'libs/ui/src/icons';
import { RemoteComputer } from '@decipad/remote-computer';

interface IntegrationProps {
  readonly workspaceId: string;
  readonly editor: MyEditor;
}

const useRunner = (
  notebookId: string,
  computer: RemoteComputer
): GenericContainerRunner => {
  const connectionType = useConnectionStore((s) => s.connectionType);

  const runner = useMemo(() => {
    switch (connectionType) {
      case 'csv':
      case 'notion':
      case 'gsheets':
      case 'mysql':
        return new URLRunner(undefined, undefined, connectionType);
      case 'codeconnection':
        return new CodeRunner(notebookId, computer, undefined);
      default:
        throw new Error('NOT IMPLEMENTED');
    }
  }, [connectionType, computer, notebookId]);

  useEffect(() => {
    if (runner instanceof URLRunner) {
      runner.initWorker();
    }

    return () => {
      if (runner instanceof URLRunner) {
        runner.deinitWorker();
      }
    };
  }, [runner]);

  return runner;
};

const ConcreteIntegration: FC<IntegrationProps> = ({ workspaceId, editor }) => {
  const [stage, connectionType, setter, next, back] = useConnectionStore(
    (s) => [
      s.stage,
      s.connectionType,
      s.Set,
      s.next,
      s.back,
      s.existingIntegration,
    ]
  );

  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  const { queries } = useResourceUsage();

  const [info, onExecute] = useState<Array<TExecution>>([]);

  const [externalData, setExternalData] = useState<
    ExternalDataSourceFragmentFragment | undefined
  >(undefined);

  useAnalytics();

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  const computer = useComputer();
  const runner = useRunner(notebookId, computer);

  const onRun = useCallback(async () => {
    if (queries.hasReachedLimit) return;

    queries.incrementUsageWithBackend(workspaceId);
    onExecute([]);

    onExecute((v) => [...v, { status: 'run' }]);
    const res = await runner.import();

    if (res instanceof Error) {
      onExecute((v) => [...v, { status: 'error', err: res }]);
      return;
    }

    onExecute((v) => [...v, { status: 'success', ok: true }]);
    setter({ rawResult: '', resultPreview: res });
  }, [queries, runner, setter, workspaceId]);

  const screen = useIntegrationScreenFactory(
    workspaceId,
    runner,
    onRun,
    externalData,
    setExternalData
  );

  useCreateIntegration(editor, runner);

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
        onRun={onRun}
        tabStage={stage}
        connectionTabLabel={getConnectionDisplayLabel(connectionType)}
        onTabClick={(s) => setter({ stage: s })}
        onBack={back}
        onContinue={next}
        onClose={() => setSidebar('closed')}
      >
        {screen}
      </WrapperIntegrationModalDialog>
    </ExecutionContext.Provider>
  );
};

export const Integrations: FC<IntegrationProps> = (props) => {
  const stage = useConnectionStore((s) => s.stage);
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  useResetState();

  if (stage === 'pick-integration') {
    return (
      <S.IntegrationWrapper>
        <S.CloseIconWrapper>
          <div onClick={() => setSidebar('closed')}>
            <Close />
          </div>
        </S.CloseIconWrapper>
        <SelectIntegration integrations={IntegrationList} />
      </S.IntegrationWrapper>
    );
  }

  return <ConcreteIntegration {...props} />;
};
