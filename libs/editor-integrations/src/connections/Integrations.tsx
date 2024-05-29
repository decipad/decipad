import {
  ExecutionContext,
  getConnectionDisplayLabel,
  useConnectionStore,
  TExecution,
  useResourceUsage,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import {
  SelectIntegration,
  WrapperIntegrationModalDialog,
  cssVar,
} from '@decipad/ui';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  useAnalytics,
  useConnectionActionMenu,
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

interface IntegrationProps {
  readonly workspaceId?: string;
  readonly editor: MyEditor;
}

const useRunner = (notebookId: string): GenericContainerRunner => {
  const connectionType = useConnectionStore((s) => s.connectionType);

  const runner = useMemo(() => {
    switch (connectionType) {
      case 'csv':
      case 'notion':
      case 'gsheets':
      case 'mysql':
        return new URLRunner(undefined, undefined, connectionType);
      case 'codeconnection':
        return new CodeRunner(notebookId, undefined);
      default:
        throw new Error('NOT IMPLEMENTED');
    }
  }, [connectionType, notebookId]);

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

const ConcreteIntegration: FC<IntegrationProps> = ({
  workspaceId = '',
  editor,
}) => {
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

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const actionMenu = useConnectionActionMenu(workspaceId, onExecute);

  const { queries } = useResourceUsage();

  const [externalData, setExternalData] = useState<
    ExternalDataSourceFragmentFragment | undefined
  >(undefined);

  useAnalytics();

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  const runner = useRunner(notebookId);

  const screen = useIntegrationScreenFactory(
    workspaceId,
    runner,
    () => onExecute({ status: 'run' }),
    externalData,
    setExternalData
  );

  useCreateIntegration(editor, runner);

  useEffect(() => {
    // TODO, move this into useCallback
    async function run() {
      if (info.status === 'run') {
        const res = await runner.import();

        setter({ rawResult: '', resultPreview: res });

        onExecute({ status: 'unset' });
      }
    }

    run();
  }, [connectionType, info.status, runner, setter]);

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
        onRun={() => {
          if (queries.hasReachedLimit) return;

          queries.incrementUsageWithBackend(workspaceId);
          onExecute({ status: 'run' });
        }}
        tabStage={stage}
        connectionTabLabel={getConnectionDisplayLabel(connectionType)}
        onTabClick={(s) => setter({ stage: s })}
        onBack={back}
        onReset={() => {}}
        onContinue={next}
        onClose={() => setSidebar('closed')}
        actionMenu={actionMenu}
        isCode={connectionType === 'codeconnection'}
        hideRunButton={
          connectionType === 'notion' || connectionType === 'gsheets'
        }
      >
        {screen}
      </WrapperIntegrationModalDialog>
    </ExecutionContext.Provider>
  );
};

export const Integrations: FC<IntegrationProps> = (props) => {
  const stage = useConnectionStore((s) => s.stage);

  useResetState();

  if (stage === 'pick-integration') {
    return (
      <div
        css={{
          backgroundColor: cssVar('backgroundMain'),
          padding: '16px',
          borderRadius: '16px',
        }}
      >
        <SelectIntegration integrations={IntegrationList} />
      </div>
    );
  }

  return <ConcreteIntegration {...props} />;
};
