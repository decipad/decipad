import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_MATRIX_INPUT,
  type PlateComponent,
  type UserIconKey,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import type { AvailableSwatchColor } from '@decipad/ui';
import { EditorTable } from '@decipad/ui';
import { useEditorStylesContext } from '@decipad/react-contexts';

export const MatrixInput: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_MATRIX_INPUT);

  const { color: defaultColor } = useEditorStylesContext();

  return (
    <DraggableBlock
      element={element}
      blockKind={'editorWideTable'}
      {...attributes}
      dependencyId={element.id}
      key={element.id}
      isDownloadable
    >
      <EditorTable
        id={element.id}
        icon={(element.icon ?? 'TableSmall') as UserIconKey}
        color={(element.color ?? defaultColor) as AvailableSwatchColor}
        isCollapsed={element.isCollapsed}
        tableWidth="WIDE"
      >
        {children}
      </EditorTable>
    </DraggableBlock>
  );
};
