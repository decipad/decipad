import { ELEMENT_POWER_TH, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { atoms } from '@decipad/ui';

export const PowerTableColumnHeader: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_POWER_TH);
  return (
    <atoms.PowerTableColumnHeader
      name={element.name}
      type={element.cellType}
      attributes={attributes}
    >
      {children}
    </atoms.PowerTableColumnHeader>
  );
};
