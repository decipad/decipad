import {
  ExecutionContext,
  getConnectionDisplayLabel,
  useCodeConnectionStore,
  useConnectionStore,
  TExecution,
  useResourceUsage,
  useNotebookMetaData,
} from '@decipad/react-contexts';
import { WrapperIntegrationModalDialog } from '@decipad/ui';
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

interface IntegrationProps {
  readonly workspaceId?: string;
  readonly editor: MyEditor;
}

const useRunner = (notebookId: string): GenericContainerRunner => {
  const [connectionType, typeMapping, setter] = useConnectionStore((s) => [
    s.connectionType,
    s.typeMapping,
    s.Set,
  ]);

  const runner = useMemo(() => {
    switch (connectionType) {
      case 'csv':
        return new URLRunner(undefined);
      case 'codeconnection':
        return new CodeRunner(notebookId);
      default:
        throw new Error('NOT IMPLEMENTED');
    }
  }, [connectionType, notebookId]);

  useEffect(() => {
    if (typeMapping == null) {
      return;
    }

    runner.setTypes(typeMapping);
    setter({ typeMapping: undefined });
  }, [runner, setter, typeMapping]);

  return runner;
};

export const Integrations: FC<IntegrationProps> = ({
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

  const codeStoreReset = useCodeConnectionStore((s) => s.reset);

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const actionMenu = useConnectionActionMenu(workspaceId, onExecute);

  const { queries } = useResourceUsage();

  useAnalytics();
  useResetState();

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
        showTabs={stage !== 'pick-integration'}
        onTabClick={(s) => setter({ stage: s })}
        onBack={back}
        onReset={codeStoreReset}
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
