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
import { useState } from 'react';
import {
  useAnalytics,
  useConnectionActionMenu,
  useCreateIntegration,
  useIntegrationScreenFactory,
  useResetState,
} from '../hooks';
import { MyEditor } from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';

interface IntegrationProps {
  readonly workspaceId?: string;
  readonly editor: MyEditor;
}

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

  const screen = useIntegrationScreenFactory(workspaceId);
  const actionMenu = useConnectionActionMenu(workspaceId, onExecute);

  const { queries } = useResourceUsage();

  useCreateIntegration(editor);
  useAnalytics();
  useResetState();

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
