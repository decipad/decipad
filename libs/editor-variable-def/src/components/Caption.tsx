import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_CAPTION } from '@decipad/editor-types';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(
      `Caption should be used to display only ${ELEMENT_CAPTION} elements`
    );
  }

  return (
    <div {...attributes}>
      <molecules.Caption>{children}</molecules.Caption>
    </div>
  );
};
