import {
  ExecutionContext,
  getConnectionDisplayLabel,
  useCodeConnectionStore,
  useConnectionStore,
  TExecution,
  useGSheetConnectionStore,
} from '@decipad/react-contexts';
import { Dialog, WrapperIntegrationModalDialog } from '@decipad/ui';
import type { FC } from 'react';
import { useEffect, useState } from 'react';
import {
  useConnectionActionMenu,
  useCreateIntegration,
  useIntegrationScreenFactory,
} from '../hooks';
import { useClientEvents } from '@decipad/client-events';
import { useSearchParams } from 'react-router-dom';
import { ImportElementSource } from '@decipad/editor-types';

interface IntegrationProps {
  readonly workspaceId?: string;
}

/**
 * When you navigate to the workspace, you might `leave` the store open.
 * So we need to clean up after the user.
 */
function useResetState() {
  const [abort, setter] = useConnectionStore((store) => [
    store.abort,
    store.Set,
  ]);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    abort();

    if (searchParams.has('connection')) {
      const connState = JSON.parse(
        Buffer.from(searchParams.get('connection')!, 'base64').toString('utf8')
      ) as {
        connectionType: ImportElementSource;
        open: boolean;
      };

      setter({ ...connState, stage: 'connect' });
    }

    if (searchParams.has('integration')) {
      const integrationState = JSON.parse(
        Buffer.from(searchParams.get('integration')!, 'base64').toString('utf8')
      ) as Partial<ReturnType<typeof useGSheetConnectionStore['getState']>>;

      useGSheetConnectionStore.getState().Set(integrationState);
    }

    //
    // React strict mode runs useEffects twice.
    // So, we would reset the state, clear the query strings,
    // and then run the effect again (after query string is cleared).
    //
    setTimeout(() => {
      setSearchParams((p) => {
        p.delete('connection');
        p.delete('integration');
        return p;
      });
    }, 2000);

    return () => {
      abort();
    };
  }, [abort, searchParams, setSearchParams, setter]);
}

function useAnalytics() {
  const [stage, connectionType, createIntegration] = useConnectionStore((s) => [
    s.stage,
    s.connectionType,
    s.createIntegration,
  ]);

  const track = useClientEvents();

  useEffect(() => {
    if (
      connectionType !== 'notion' &&
      connectionType !== 'codeconnection' &&
      connectionType !== 'mysql'
    ) {
      return;
    }

    if (stage === 'connect') {
      track({
        segmentEvent: {
          type: 'action',
          action: 'Integration: Notebook viewed',
          props: { type: connectionType },
        },
      });
    }

    if (createIntegration) {
      track({
        segmentEvent: {
          type: 'action',
          action: 'Integration: Notebook Integration added',
          props: { type: 'notion' },
        },
      });
    }
  }, [connectionType, stage, track, createIntegration]);
}

export const Integrations: FC<IntegrationProps> = ({ workspaceId = '' }) => {
  const [
    open,
    changeOpen,
    stage,
    connectionType,
    setter,
    next,
    back,
    existingIntegration,
  ] = useConnectionStore((s) => [
    s.open,
    s.changeOpen,
    s.stage,
    s.connectionType,
    s.Set,
    s.next,
    s.back,
    s.existingIntegration,
  ]);
  const codeStore = useCodeConnectionStore();

  // useResetState();

  const [info, onExecute] = useState<TExecution<boolean>>({
    status: 'unset',
  });

  const screen = useIntegrationScreenFactory(workspaceId);
  const actionMenu = useConnectionActionMenu(workspaceId, onExecute);

  useCreateIntegration();
  useAnalytics();

  return (
    <ExecutionContext.Provider value={{ info, onExecute }}>
      <Dialog open={open} setOpen={changeOpen}>
        <WrapperIntegrationModalDialog
          title="Connect to your data"
          workspaceId={workspaceId}
          tabStage={stage}
          connectionTabLabel={getConnectionDisplayLabel(connectionType)}
          showTabs={stage !== 'pick-integration'}
          onTabClick={(s) => setter({ stage: s })}
          onBack={back}
          onReset={codeStore.reset}
          onContinue={next}
          setOpen={changeOpen}
          isEditing={!!existingIntegration}
          actionMenu={actionMenu}
          isCode={connectionType === 'codeconnection'}
          hideRunButton={
            connectionType === 'notion' || connectionType === 'gsheets'
          }
        >
          {screen}
        </WrapperIntegrationModalDialog>
      </Dialog>
    </ExecutionContext.Provider>
  );
};
