import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_EXPRESSION } from '@decipad/editor-types';

export const Expression: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  if (element?.type !== ELEMENT_EXPRESSION) {
    throw new Error(
      `Expression should be used to display only ${ELEMENT_EXPRESSION} elements`
    );
  }

  return (
    <div {...attributes}>
      <molecules.Expression>{children}</molecules.Expression>
    </div>
  );
};
