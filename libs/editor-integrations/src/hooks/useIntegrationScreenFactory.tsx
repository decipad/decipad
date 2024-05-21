import type { ReactNode } from 'react';
import { useEffect, useMemo } from 'react';
import { ConnectionsMenu, SecretsMenu, SelectIntegration } from '@decipad/ui';
import type { TExecution } from '@decipad/react-contexts';
import {
  useConnectionStore,
  useSQLConnectionStore,
} from '@decipad/react-contexts';
import { IntegrationList, Connection, ResultPreview } from '../Connections';
import { useToast } from '@decipad/toast';
import { notebooks, useRouteParams } from '@decipad/routing';

/**
 * Factory method to return different integrations based on state.
 * Used to abstract away the selection of integration screens.
 */
export const useIntegrationScreenFactory = (workspaceId: string): ReactNode => {
  const { warning, Set, Stringify, ...store } = useConnectionStore();
  const toast = useToast();

  const {
    notebook: { id: notebookId },
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);

  useEffect(() => {
    if (warning) {
      toast('This type cannot be used for this value', 'warning');
      Set({ warning: undefined });
    }
  }, [Set, warning, toast]);

  const screen = useMemo(() => {
    switch (store.stage) {
      case 'pick-integration':
        return <SelectIntegration integrations={IntegrationList} />;
      case 'connect':
        return (
          <Connection
            workspaceId={workspaceId}
            notebookId={notebookId}
            type={store.connectionType}
            typeMapping={store.resultTypeMapping}
            setResultPreview={(r) => Set({ resultPreview: r })}
            setRawResult={(r) => Set({ rawResult: r })}
            getConnState={Stringify}
          />
        );
      case 'map':
        return (
          <ResultPreview
            result={store.rawResult != null ? store.resultPreview : undefined}
            name={store.varName || ''}
            setName={(name) => Set({ varName: name })}
            setTypeMapping={store.setResultTypeMapping}
            timeOfLastRun={store.timeOfLastRun}
            columnsToHide={store.columnsToHide}
            setColumnsToHide={(c) => Set({ columnsToHide: c })}
          />
        );
    }
  }, [
    Set,
    Stringify,
    notebookId,
    store.columnsToHide,
    store.connectionType,
    store.rawResult,
    store.resultPreview,
    store.resultTypeMapping,
    store.setResultTypeMapping,
    store.stage,
    store.timeOfLastRun,
    store.varName,
    workspaceId,
  ]);

  return screen;
};

export function useConnectionActionMenu(
  workspaceId: string,
  onExecute: (arg: TExecution<boolean>) => void
): ReactNode {
  const [connectionType, stage] = useConnectionStore((state) => [
    state.connectionType,
    state.stage,
  ]);
  const sqlStore = useSQLConnectionStore();

  // Currently, we only need action menus in the connect stage.
  if (stage !== 'connect') {
    return null;
  }

  switch (connectionType) {
    case 'codeconnection':
      return (
        <SecretsMenu
          workspaceId={workspaceId}
          onAddSecret={(secretName) =>
            onExecute({
              status: 'secret',
              name: secretName,
            })
          }
        />
      );
    case 'mysql':
      return (
        <ConnectionsMenu
          workspaceId={workspaceId}
          selectedDataSource={sqlStore.ExternalDataName}
          onSelectConnection={(ExternalDataId, ExternalDataName) => {
            sqlStore.Set({
              ExternalDataId,
              ExternalDataName,
            });
          }}
        />
      );
    default:
      return null;
  }
}
