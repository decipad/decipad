import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor, useReadOnly } from 'slate-react';
import { Editor, Path } from 'slate';
import { molecules } from '@decipad/ui';
import {
  ELEMENT_TR,
  PlateComponent,
  TableElement,
} from '@decipad/editor-types';
import { useTableActions } from '../../contexts';

export const TableRow: PlateComponent = ({ attributes, children, element }) => {
  if (element?.type !== ELEMENT_TR) {
    throw new Error('TableRow is meant to render table rows');
  }
  const editor = usePlateEditorRef();
  const path = ReactEditor.findPath(editor, element);
  const [tableElement] = Editor.node(editor, Path.parent(path));
  const { onAddColumn, onRemoveRow } = useTableActions(
    editor,
    tableElement as TableElement
  );

  const readOnly = useReadOnly();

  const firstChild = path[path.length - 1] === 0;
  if (firstChild) {
    return (
      <molecules.TableHeaderRow
        readOnly={readOnly}
        actionsColumn={!readOnly}
        onAddColumn={onAddColumn}
      >
        {children}
      </molecules.TableHeaderRow>
    );
  }
  return (
    <molecules.TableRow
      {...attributes}
      readOnly={readOnly}
      onRemove={() => onRemoveRow(element.id)}
    >
      {children}
    </molecules.TableRow>
  );
};
