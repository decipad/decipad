import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  TableCellElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { atoms, organisms } from '@decipad/ui';
import { useFormulaResult } from './useFormulaResult';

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

  const result = useFormulaResult(
    element as TableCellElement | TableHeaderElement
  );

  if (result != null) {
    // IMPORTANT NOTE: do not remove the children elements from rendering.
    // Even though they're one element with an empty text property, their absence triggers
    // an uncaught exception in slate-react.
    // Also, be careful with the element structure:
    // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
    return (
      <td {...attributes}>
        {children}
        <div contentEditable={false}>
          <organisms.CodeResult {...result} />
        </div>
      </td>
    );
  }

  return (
    <atoms.TableData as="td" attributes={attributes} isEditable>
      {children}
    </atoms.TableData>
  );
};
