import { useEnsureValidVariableName } from '@decipad/editor-hooks';
import type { PlateComponent, TableElement } from '@decipad/editor-types';
import {
  ELEMENT_MATRIX_INPUT_CAPTION,
  ELEMENT_TABLE,
  useMyEditorRef,
} from '@decipad/editor-types';
import { assertElementType, getAboveNodeSafe } from '@decipad/editor-utils';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { EditableTableCaption, Tooltip } from '@decipad/ui';
import { findNodePath, getNodeString, isElement } from '@udecode/plate-common';

export const MatrixInputCaption: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  const readOnly = useIsEditorReadOnly();

  assertElementType(element, ELEMENT_MATRIX_INPUT_CAPTION);
  const editor = useMyEditorRef();
  const path = findNodePath(editor, element);
  const parent = getAboveNodeSafe<TableElement>(editor, {
    at: path,
    match: (node) => {
      return isElement(node) && node.type === ELEMENT_TABLE;
    },
  });

  const tableBlockId = parent?.[0].id;
  const firstThId = parent?.[0].children?.[1]?.children?.[0].id;

  // ensure name is unique
  const varNameElement = element.children[0];
  const tooltip = useEnsureValidVariableName(varNameElement, [
    tableBlockId,
    firstThId,
  ]);

  const caption = (
    <div {...attributes}>
      <EditableTableCaption
        readOnly={readOnly}
        isForWideTable
        empty={getNodeString(element.children[0]).length === 0}
      >
        {children}
      </EditableTableCaption>
    </div>
  );

  return tooltip ? (
    <Tooltip side="left" hoverOnly open trigger={caption}>
      {tooltip}
    </Tooltip>
  ) : (
    caption
  );
};
