import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useGlobalFindNode,
  useGlobalFindNodeEntry,
} from '@decipad/editor-hooks';
import { EmptyWrapper } from './shared';
import { IntegrationTypes } from '@decipad/editor-types';
import { useNotebookMetaData, useResourceUsage } from '@decipad/react-contexts';
import { useEditorController } from '@decipad/notebook-state';
import { Result } from '@decipad/remote-computer';
import { getNodeString } from '@udecode/plate-common';
import { useRunner } from '../runners';
import omit from 'lodash/omit';
import { useToast } from '@decipad/toast';
import { formatError } from '@decipad/format';
import { WrapperIntegrationModalDialog } from '@decipad/ui';
import { UpgradeWarningBlock } from '@decipad/editor-components';
import { ResultPreview } from './ResultPreview';

type EditIntegrationProps = { workspaceId: string; integrationBlockId: string };
type ConcreteEditIntegrationProps = EditIntegrationProps & {
  block: IntegrationTypes.IntegrationBlock;
};

const ConcreteEditIntegration: FC<ConcreteEditIntegrationProps> = ({
  workspaceId,
  block,
}) => {
  const setSidebar = useNotebookMetaData((s) => s.setSidebar);

  const findNode = useGlobalFindNode();
  const findNodeEntry = useGlobalFindNodeEntry();

  const controller = useEditorController();

  if (findNode == null || findNodeEntry == null || controller == null) {
    throw new Error('Needed functions cannot be null here');
  }

  const { queries } = useResourceUsage();

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<Result.Result | undefined>(undefined);

  const varName = getNodeString(block.children[0]);
  const runner = useRunner(
    block.integrationType,
    block.typeMappings,
    block.isFirstRowHeader
  );

  // Refactor this to allow for testing.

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

    setSidebar({ type: 'closed' });
  }, [block, controller, findNodeEntry, runner, setSidebar]);

  const toast = useToast();
  const [gen, setGen] = useState(0);
  const lastGen = useRef(-1);

  const resultListener = useCallback(
    ([err, res]: [err: Error | undefined, res: Result.Result | undefined]) => {
      if (err || res) {
        lastGen.current = gen;
        queries.incrementUsageWithBackend(workspaceId);
      }
      if (err) {
        toast.error(err.message);
      }
      if (res) {
        if (res.type.kind === 'type-error') {
          const error = formatError('en-US', res.type.errorCause);
          toast.error(error);
        } else {
          setResult(res);
        }
      }
      setLoading(false);
    },
    [gen, queries, toast, workspaceId]
  );

  const hasReachedLimit = useMemo(() => queries.hasReachedLimit, [queries]);

  useEffect(() => {
    if (gen < 0 || gen <= lastGen.current || hasReachedLimit) return;

    setLoading(true);
    const unsubscribe = runner.import(resultListener);

    return () => {
      (async () => {
        (await unsubscribe)();
      })();
    };
  }, [queries, resultListener, runner, workspaceId, gen, hasReachedLimit]);

  const run = useCallback(() => {
    setGen((v) => v + 1);
  }, []);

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
      onBack={() => setSidebar({ type: 'closed' })}
      onContinue={onEditBlock}
      onClose={() => setSidebar({ type: 'closed' })}
    >
      <ResultPreview
        result={result}
        name={varName}
        onChangeName={() => {
          // not used?
        }}
        onChangeType={(index, type) => {
          runner.setTypeIndex(index, type);
          run();
        }}
        isFirstRowHeader={block.isFirstRowHeader}
        setFirstRowHeader={() => {}}
      />
    </WrapperIntegrationModalDialog>
  );
};

/**
 * Entry component for editing an existing integration.
 *
 * We don't allow complete editing (such as changing URL), but we
 * allow changing types.
 */
export const EditIntegration: FC<EditIntegrationProps> = (props) => {
  const findNode = useGlobalFindNode();
  if (findNode == null) {
    return (
      <EmptyWrapper>
        Sorry, cannot edit integration. Please contact support.
      </EmptyWrapper>
    );
  }

  const block = findNode((n) => n.id === props.integrationBlockId) as
    | IntegrationTypes.IntegrationBlock
    | undefined;

  if (block == null || block.type !== 'integration-block') {
    return (
      <EmptyWrapper>
        Sorry, this integration seems to not exist in your notebook.
      </EmptyWrapper>
    );
  }

  return <ConcreteEditIntegration {...props} block={block} />;
};
