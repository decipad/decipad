import { useMemo } from 'react';
import {
  PlateComponent,
  ELEMENT_TIMELINE,
  useTEditorRef,
} from '@decipad/editor-types';
import { DraggableBlock } from '@decipad/editor-components';
import {
  AvailableSwatchColor,
  UserIconKey,
  DataView as UIDataView,
  VoidBlock,
  TimelineMenu,
} from '@decipad/ui';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { DataViewData } from '@decipad/editor-data-view';
import { useEditorStylesContext } from '@decipad/react-contexts';
import { getExprRef } from '../../../computer/src/exprRefs/index';
import { useAvailableIdentifiers, useTimelineActions } from '../hooks';

export const Timeline: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_TIMELINE);

  const editor = useTEditorRef();
  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const { color: defaultColor } = useEditorStylesContext();

  const exprRef = useMemo(() => getExprRef(element.id), [element.id]);

  const availableIdentifiers = useAvailableIdentifiers();
  const { onInsertColumn } = useTimelineActions(element);

  return (
    <DraggableBlock element={element} blockKind={'editorTable'} {...attributes}>
      <UIDataView
        variableName={exprRef}
        onChangeIcon={saveIcon}
        onChangeColor={saveColor}
        icon={(element.icon ?? 'Table') as UserIconKey}
        color={(element.color ?? defaultColor) as AvailableSwatchColor}
        rotate={true}
        data={
          <DataViewData
            tableName={exprRef}
            columns={sortedColumns}
            rotate={true}
            headers={headers}
          />
        }
      >
        {children}
        <VoidBlock>
          <TimelineMenu
            availableIdentifiers={availableIdentifiers}
            onInsertColumn={onInsertColumn}
          />
        </VoidBlock>
      </UIDataView>
    </DraggableBlock>
  );
};
