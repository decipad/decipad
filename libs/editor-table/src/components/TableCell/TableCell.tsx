import { PlateComponent, ELEMENT_TH, ELEMENT_TD } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { usePlateEditorRef } from '@udecode/plate';
import { ReactEditor } from 'slate-react';

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const type = element?.type;
  if (!element || (type !== ELEMENT_TH && type !== ELEMENT_TD)) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }
  const editor = usePlateEditorRef();
  const path = ReactEditor.findPath(editor, element);
  const isFirst = path[path.length - 1] === 0;
  return (
    <td {...attributes}>
      <atoms.TableData isFirstOfType={isFirst} isEditable>
        {children}
      </atoms.TableData>
    </td>
  );
};
