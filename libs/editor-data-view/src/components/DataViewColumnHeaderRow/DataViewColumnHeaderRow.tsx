import {
  ELEMENT_DATA_VIEW,
  ELEMENT_DATA_VIEW_TR,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { assertElementType, useElementAbove } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';
import { useDataView } from '../../hooks';

export const DataViewColumnHeaderRow: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_DATA_VIEW_TR);

  const editor = useTEditorRef();

  const aboveElement = useElementAbove(editor, element, {});

  assertElementType(aboveElement, ELEMENT_DATA_VIEW);

  const { onDelete, onInsertColumn, sortedColumns, availableColumns } =
    useDataView({
      editor,
      element: aboveElement,
    });

  return (
    <atoms.DataViewColumnHeaderRow
      attributes={attributes}
      onInsertColumn={onInsertColumn}
      onDeleteColumn={onDelete}
      sortedColumns={sortedColumns}
      availableColumns={availableColumns}
    >
      {children}
    </atoms.DataViewColumnHeaderRow>
  );
};
