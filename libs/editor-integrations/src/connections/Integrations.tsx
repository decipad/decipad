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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAnalytics,
  useCreateIntegration,
  useIntegrationScreenFactory,
  useResetState,
} from '../hooks';
import {
  ImportElementSource,
  IntegrationTypes,
  MyEditor,
} from '@decipad/editor-types';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { CodeRunner, GenericContainerRunner, URLRunner } from '../runners';
import { notebooks, useRouteParams } from '@decipad/routing';
import { IntegrationList } from './IntegrationList';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Close } from 'libs/ui/src/icons';
import { Result } from '@decipad/remote-computer';
import {
  useEditorController,
  useGlobalFindNode,
  useGlobalFindNodeEntry,
} from '@decipad/editor-hooks';
import { ResultPreview } from './ResultPreview';
import { getNodeString } from '@udecode/plate-common';
import { assertInstanceOf } from '../utils';
import { omit } from 'lodash';
import { Computer } from '@decipad/computer-interfaces';

interface IntegrationProps {
  readonly workspaceId: string;
  readonly editor: MyEditor;
}

const useRunner = (
  notebookId: string,
  computer: Computer,
  connectionType: ImportElementSource
): GenericContainerRunner => {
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
  const runner = useRunner(notebookId, computer, connectionType!);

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

/**
 * Entry component for creating a new integration.
 */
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

type EditIntegrationProps = IntegrationProps & { integrationBlockId: string };

/**
 * Entry component for editing an existing integration.
 *
 * We don't allow complete editing (such as changing URL), but we
 * allow changing types.
 */
export const EditIntegration: FC<EditIntegrationProps> = ({
  integrationBlockId,
  workspaceId,
}) => {
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  const findNode = useGlobalFindNode();
  const findNodeEntry = useGlobalFindNodeEntry();
  const computer = useComputer();
  const controller = useEditorController();
  const { queries } = useResourceUsage();

  const [result, setResult] = useState<Result.Result | undefined>(undefined);

  const {
    notebook: { id: notebookId },
  } = useRouteParams(notebooks({}).notebook);

  if (findNode == null || findNodeEntry == null || controller == null) {
    throw new Error('FindNode function not available');
  }

  const block = findNode((n) => n.id === integrationBlockId) as
    | IntegrationTypes.IntegrationBlock
    | undefined;

  if (block == null) {
    // TODO change this so that it doesn't throw.
    //
    // Render another component with the props properly set.
    throw new Error('bruh');
  }

  const varName = getNodeString(block.children[0]);
  const runner = useRunner(notebookId, computer, block.integrationType.type);

  const onEditBlock = useCallback(() => {
    const entry = findNodeEntry((n) => n.id === block.id);
    if (entry == null) {
      throw new Error('Could not find the integration you are trying to edit.');
    }

    const [, path] = entry;

    controller.apply({
      type: 'set_node',
      path,
      properties: omit(block, ['children']),
      newProperties: {
        ...omit(block, ['children']),
        typeMappings: runner.getTypes(),
      } satisfies Partial<IntegrationTypes.IntegrationBlock>,
    });
  }, [block, controller, findNodeEntry, runner]);

  const onRun = useCallback(async () => {
    if (queries.hasReachedLimit) return;

    queries.incrementUsageWithBackend(workspaceId);
    const res = await runner.import();

    if (res == null || res instanceof Error) {
      // TODO: error handling
      return;
    }

    setResult(res);
  }, [queries, runner, workspaceId]);

  const initialRun = useRef(false);

  useEffect(() => {
    if (initialRun.current) {
      return;
    }

    initialRun.current = true;

    switch (block.integrationType.type) {
      case 'codeconnection':
        assertInstanceOf(runner, CodeRunner);
        runner.code = block.integrationType.code;
    }

    onRun();
  }, [onRun, runner, block.integrationType]);

  // Might be worth seperating this UI component further to allow for stuff like this.
  return (
    <WrapperIntegrationModalDialog
      title="Edit your integration"
      infoPanel={
        <UpgradeWarningBlock
          type="queries"
          variant="block"
          workspaceId={workspaceId}
        />
      }
      onRun={onRun}
      tabStage="map"
      hideTabs
      connectionTabLabel={getConnectionDisplayLabel(undefined)}
      onTabClick={() => {}}
      onBack={() => setSidebar('closed')}
      onContinue={onEditBlock}
      onClose={() => setSidebar('closed')}
    >
      <ResultPreview
        result={result}
        name={varName}
        setName={() => {
          // not used.
        }}
        setTypeMapping={(index, type) => {
          runner.setTypeIndex(index, type);
          onRun();
        }}
        timeOfLastRun={undefined}
        columnsToHide={[]}
        setColumnsToHide={() => {
          // TODO: add hide columns
        }}
      />
    </WrapperIntegrationModalDialog>
  );
};
