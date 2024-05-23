import {
  DraggableBlock,
  UpgradeWarningBlock,
  insertDataViewBelow,
  insertPlotBelow,
} from '@decipad/editor-components';
import { useNodePath } from '@decipad/editor-hooks';
import type { MyElement, PlateComponent } from '@decipad/editor-types';
import {
  ELEMENT_INTEGRATION,
  ImportElementSourcePretty,
  useMyEditorRef,
} from '@decipad/editor-types';
import { assertElementType, isStructuredElement } from '@decipad/editor-utils';
import {
  useComputer,
  useCurrentWorkspaceStore,
  useIsEditorReadOnly,
  useResourceUsage,
} from '@decipad/react-contexts';
import { removeFocusFromAllBecauseSlate } from '@decipad/react-utils';
import { Result, getExprRef } from '@decipad/remote-computer';
import type { MarkType } from '@decipad/ui';
import {
  AnimatedIcon,
  IntegrationBlock as UIIntegrationBlock,
  icons,
} from '@decipad/ui';
import { getNodeString, getPreviousNode } from '@udecode/plate-common';
import type { ComponentProps } from 'react';
import { useCallback, useState } from 'react';
import { useClientEvents } from '@decipad/client-events';
import { useIntegration } from '../hooks/useIntegration';

type IntegrationButtons = Pick<
  ComponentProps<typeof UIIntegrationBlock>,
  'actionButtons'
>;

function canBePlotted(result: Result.Result | undefined): boolean {
  return (
    result?.type.kind === 'materialized-column' ||
    result?.type.kind === 'column' ||
    result?.type.kind === 'table' ||
    result?.type.kind === 'materialized-table'
  );
}

export const IntegrationBlock: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  assertElementType(element, ELEMENT_INTEGRATION);

  const [showData, setShowData] = useState(false);
  const [animated, setAnimated] = useState(false);

  const { onRefresh, onEdit, result } = useIntegration(element);

  const workspaceId = useCurrentWorkspaceStore((w) => w.workspaceInfo.id);

  const editor = useMyEditorRef();
  const path = useNodePath(element);
  const prevElement = getPreviousNode<MyElement>(editor, { at: path });
  const computer = useComputer();
  const readOnly = useIsEditorReadOnly();

  // @ts-ignore - it does exist
  const err = resultType?.errorCause;

  const errCause =
    err?.errType === 'duplicated-name'
      ? 'Variable name is duplicated. Change it.'
      : 'An error has occured';

  const onAddDataViewButtonPress = useCallback(() => {
    return (
      path &&
      insertDataViewBelow(
        editor,
        path,
        computer,
        element.id,
        getNodeString(element.children[0])
      )
    );
  }, [computer, editor, element, path]);

  const onAddChartViewButtonPress = useCallback(
    (markType: MarkType) => {
      return (
        path && insertPlotBelow(editor, path, markType, getExprRef(element.id))
      );
    },
    [editor, element.id, path]
  );

  const editButton = {
    type: 'button' as 'button',
    text: 'Edit source',
    onClick: onEdit,
    icon: <icons.Source />,
  };

  const { actionButtons }: IntegrationButtons = {
    actionButtons: canBePlotted(result)
      ? [
          editButton,
          {
            type: 'button',
            text: 'Pivot view',
            onClick: onAddDataViewButtonPress,
            icon: <icons.TableSmall />,
          },
          {
            type: 'chart',
            onClick: onAddChartViewButtonPress,
          },
        ]
      : [editButton],
  };

  const track = useClientEvents();
  const { queries } = useResourceUsage();

  const handleClick = async () => {
    if (queries.hasReachedLimit) return;

    if (workspaceId) {
      //
      // Potentially undefined because we could be in the Playground
      // And there we don't want to increment usage.
      //
      queries.incrementUsageWithBackend(workspaceId);
    }

    onRefresh();

    setAnimated(true);
    setTimeout(() => {
      setAnimated(false);
    }, 1000);

    track({
      segmentEvent: {
        type: 'action',
        action: 'Notebook Integration Query Submitted',
        props: {
          integration_type: element.integrationType.type,
          analytics_source: 'frontend',
        },
      },
    });
  };

  return (
    <DraggableBlock
      {...attributes}
      element={element}
      blockKind="live"
      hasPreviousSibling={isStructuredElement(prevElement?.[0])}
    >
      <UIIntegrationBlock
        meta={
          element.timeOfLastRun
            ? [{ label: 'Last run', value: element.timeOfLastRun }]
            : []
        }
        error={err && new Error(errCause)}
        text={ImportElementSourcePretty[element.integrationType.type]}
        actionButtons={actionButtons}
        buttons={[
          {
            children: (
              <AnimatedIcon icon={<icons.Refresh />} animated={animated} />
            ),
            onClick: handleClick,
            tooltip: (
              <UpgradeWarningBlock
                type="queries"
                variant="tooltip"
                fallback="Refresh Data"
                featureText="Unlock Refresh Data"
              />
            ),
            visible: !readOnly,
            disabled: queries.hasReachedLimit,
          },
          {
            children: showData ? <icons.Hide /> : <icons.Show />,
            onClick: () => {
              setShowData(!showData);
              removeFocusFromAllBecauseSlate();
            },
            tooltip: `${showData ? 'Hide' : 'Show'} table`,
          },
        ]}
        displayResults={showData}
        result={result}
      >
        {children}
      </UIIntegrationBlock>
    </DraggableBlock>
  );
};
