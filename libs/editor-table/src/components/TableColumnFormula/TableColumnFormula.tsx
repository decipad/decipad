import {
  ELEMENT_TABLE_COLUMN_FORMULA,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { organisms } from '@decipad/ui';

export const TableColumnFormula: PlateComponent = ({ children, element }) => {
  assertElementType(element, ELEMENT_TABLE_COLUMN_FORMULA);

  return (
    <organisms.CodeLine>
      <span contentEditable={false}>{element.columnId} </span>
      {children}
    </organisms.CodeLine>
  );
};
