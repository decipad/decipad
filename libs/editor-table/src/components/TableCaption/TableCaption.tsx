import {
  BaseElement,
  ELEMENT_TABLE_CAPTION,
  PlateComponent,
  TableCaptionElement,
} from '@decipad/editor-types';
import { molecules } from '@decipad/ui';
import { Node } from 'slate';

export const TableCaption: PlateComponent<TableCaptionElement> = ({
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
    <molecules.EditableTableCaption
      empty={Node.string(element).length === 0}
      attributes={attributes}
    >
      {children}
    </molecules.EditableTableCaption>
  );
};
