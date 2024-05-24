import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { ConnectionsMenu, SecretsMenu } from '@decipad/ui';
import type { TExecution } from '@decipad/react-contexts';
import {
  useConnectionStore,
  useSQLConnectionStore,
} from '@decipad/react-contexts';
import { Connection, ResultPreview } from '../connections';
import { notebooks, useRouteParams } from '@decipad/routing';
import { GenericContainerRunner } from '../runners';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';

/**
 * Factory method to return different integrations based on state.
 * Used to abstract away the selection of integration screens.
 */
export const useIntegrationScreenFactory = (
  workspaceId: string,
  runner: GenericContainerRunner,
  onRun: () => void,
  externalData: ExternalDataSourceFragmentFragment | undefined,
  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void
): ReactNode => {
  const { Set, ...store } = useConnectionStore();

  const {
    notebook: { id: notebookId },
    embed: _embed,
  } = useRouteParams(notebooks({}).notebook);

  const screen = useMemo(() => {
    switch (store.stage) {
      case 'connect':
        return (
          <Connection
            type={store.connectionType!}
            workspaceId={workspaceId}
            notebookId={notebookId}
            runner={runner}
            onRun={onRun}
            externalData={externalData}
            setExternalData={setExternalData}
          />
        );
      case 'map':
        return (
          <ResultPreview
            result={store.rawResult != null ? store.resultPreview : undefined}
            name={store.varName || ''}
            setName={(name) => Set({ varName: name })}
            setTypeMapping={(index, type) => {
              runner.setTypeIndex(index, type);
              onRun();
            }}
            timeOfLastRun={store.timeOfLastRun}
            columnsToHide={store.columnsToHide}
            setColumnsToHide={(c) => Set({ columnsToHide: c })}
          />
        );
      case 'pick-integration':
        throw new Error('should not reach here if pick integration');
    }
  }, [
    Set,
    externalData,
    notebookId,
    onRun,
    runner,
    setExternalData,
    store.columnsToHide,
    store.connectionType,
    store.rawResult,
    store.resultPreview,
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
