import { ReactNode, useMemo } from 'react';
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
  TimelineInsertIdentifierMenu,
} from '@decipad/ui';
import {
  assertElementType,
  useElementMutatorCallback,
  useNodePath,
} from '@decipad/editor-utils';
import { DataViewData } from '@decipad/editor-data-view';
import { useEditorStylesContext } from '@decipad/react-contexts';
import { getExprRef } from '../../../computer/src/exprRefs/index';
import {
  useAvailableIdentifiers,
  useTimelineActions,
  useTimelineColumns,
} from '../hooks';
import { TimelineHeader } from './TimelineHeader';

export const Timeline: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_TIMELINE);

  const editor = useTEditorRef();
  const saveIcon = useElementMutatorCallback(editor, element, 'icon');
  const saveColor = useElementMutatorCallback(editor, element, 'color');

  const { color: defaultColor } = useEditorStylesContext();

  const exprRef = useMemo(() => getExprRef(element.id), [element.id]);

  const availableIdentifiers = useAvailableIdentifiers();
  const { onInsertIdentifier } = useTimelineActions(element);
  const { columnResults } = useTimelineColumns(element);

  const path = useNodePath(element);
  const headers = useMemo((): ReactNode[] => {
    if (!path) {
      return [];
    }
    return element.children[1].children.map((header, index) => (
      <TimelineHeader
        element={header}
        attributes={{
          'data-slate-node': 'element',
          'data-slate-void': true,
          ref: undefined,
        }}
        overridePath={[...path, 1, index]}
      />
    ));
  }, [element.children, path]);

  return (
    <DraggableBlock element={element} blockKind={'editorTable'} {...attributes}>
      <UIDataView
        onChangeIcon={saveIcon}
        onChangeColor={saveColor}
        icon={(element.icon ?? 'Table') as UserIconKey}
        color={(element.color ?? defaultColor) as AvailableSwatchColor}
        allowRotate={false}
        rotate={true}
        data={
          <DataViewData
            tableName={exprRef}
            columns={columnResults}
            rotate={true}
            headers={[headers]}
          />
        }
      >
        {children}
        <VoidBlock>
          <TimelineInsertIdentifierMenu
            availableIdentifiers={availableIdentifiers}
            onInsertIdentifier={onInsertIdentifier}
          />
        </VoidBlock>
      </UIDataView>
    </DraggableBlock>
  );
};
