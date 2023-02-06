import { ELEMENT_DATA_SET_ROW, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';

export const DataSetRow: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_DATA_SET_ROW);

  return <div {...attributes}>{children}</div>;
};
