import {
  BaseElement,
  ELEMENT_TABLE_CAPTION,
  PlateComponent,
} from '@decipad/editor-types';
import { molecules } from '@decipad/ui';
import { getNodeString } from '@udecode/plate';

export const TableCaption: PlateComponent = ({
  element,
  attributes,
  children,
}) => {
  if (!element || (element as BaseElement)?.type !== ELEMENT_TABLE_CAPTION) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }
  return (
    <div {...attributes}>
      <molecules.EditableTableCaption
        empty={getNodeString(element).length === 0}
      >
        {children}
      </molecules.EditableTableCaption>
    </div>
  );
};
