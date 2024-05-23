import {
  ExecutionContext,
  getConnectionDisplayLabel,
  useConnectionStore,
  TExecution,
  useResourceUsage,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { SelectIntegration, WrapperIntegrationModalDialog } from '@decipad/ui';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';
import {
  useAnalytics,
  useConnectionActionMenu,
  useCreateIntegration,
  useIntegrationScreenFactory,
} from '../hooks';
import { MyEditor } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { notebooks, useRouteParams } from '@decipad/routing';
import { IntegrationList } from './IntegrationList';

interface IntegrationProps {
  readonly workspaceId?: string;
  readonly editor: MyEditor;
}

const useRunner = (notebookId: string): GenericContainerRunner => {
  const [connectionType, existingIntegration] = useConnectionStore((s) => [
    s.connectionType,
    s.existingIntegrationOptions,
  ]);

  const runner = useMemo(() => {
    switch (connectionType) {
      case 'csv':
        const r = new URLRunner(undefined, existingIntegration?.typeMappings);

        if (existingIntegration != null) {
          if (existingIntegration.integrationType.type !== 'csv') {
            throw new Error('CSV runner but no csv integraion type');
          }

          r.setUrl(existingIntegration.integrationType.csvUrl);
        }

        return r;
      case 'codeconnection':
        return new CodeRunner(
          notebookId,
          undefined,
          existingIntegration?.typeMappings
        );
      default:
        throw new Error('NOT IMPLEMENTED');
    }
  }, [connectionType, existingIntegration, notebookId]);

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
  const [stage, connectionType, setter, next, back, existingIntegration] =
    useConnectionStore((s) => [
      s.stage,
      s.connectionType,
      s.Set,
      s.next,
      s.back,
      s.existingIntegration,
    ]);

  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const actionMenu = useConnectionActionMenu(workspaceId, onExecute);

  const { queries } = useResourceUsage();

  useAnalytics();

  const {
    notebook: { id: notebookId },
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);

  const runner = useRunner(notebookId);

  useCreateIntegration(editor, runner);

  const screen = useIntegrationScreenFactory(workspaceId, runner, () =>
    onExecute({ status: 'run' })
  );

  useEffect(() => {
    // TODO, move this into useCallback
    async function run() {
      if (info.status === 'run') {
        const res = await runner.import();

        setter({ rawResult: '' /* TODO */, resultPreview: res });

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
        showTabs={existingIntegration == null}
        onTabClick={(s) => setter({ stage: s })}
        onBack={back}
        onReset={() => {}}
        onContinue={next}
        onClose={() => setSidebar('closed')}
        isEditing={!!existingIntegration}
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

  // useResetState();

  if (stage === 'pick-integration') {
    return <SelectIntegration integrations={IntegrationList} />;
  }

  return <ConcreteIntegration {...props} />;
};
