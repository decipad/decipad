import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useConnectionStore } from '@decipad/react-contexts';
import { useNotebookRoute } from '@decipad/routing';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Connection } from '../connections/Connection';
import { ResultPreview } from '../connections/ResultPreview';
import { type GenericContainerRunner } from '../runners/types';
import { createPortal } from 'react-dom';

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

  const { notebookId } = useNotebookRoute();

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
        return createPortal(
          <ResultPreview
            result={store.rawResult != null ? store.resultPreview : undefined}
            name={store.varName}
            onChangeName={(name) => Set({ varName: name })}
            onChangeType={(index, type) => {
              runner.setTypeIndex(index, type);
              onRun();
            }}
            isFirstRowHeader={runner.getIsFirstRowHeader()}
            setFirstRowHeader={(v) => {
              runner.setIsFirstRowHeader(v);
              onRun();
            }}
          />,
          document.getElementById('integrations-portal')!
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
    store.connectionType,
    store.rawResult,
    store.resultPreview,
    store.stage,
    store.varName,
    workspaceId,
  ]);

  return screen;
};
