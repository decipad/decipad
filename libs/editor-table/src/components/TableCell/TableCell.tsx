import { PlateComponent, ELEMENT_TH, ELEMENT_TD } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { isFirstChild, usePlateEditorRef } from '@udecode/plate';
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

  return (
    <td {...attributes}>
      <atoms.TableData isFirstOfType={isFirstChild(path)} isEditable>
        {children}
      </atoms.TableData>
    </td>
  );
};
