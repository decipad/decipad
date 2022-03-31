import { organisms } from '@decipad/ui';
import { PlateComponent, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';

export const VariableDef: PlateComponent = ({
  attributes,
  element,
  children,
}) => {
  if (element?.type !== ELEMENT_VARIABLE_DEF) {
    throw new Error(
      `Variable should be used to display only ${ELEMENT_VARIABLE_DEF} elements`
    );
  }
  console.log('variable def', element);
  return (
    <div {...attributes}>
      <organisms.VariableEditor>{children}</organisms.VariableEditor>
    </div>
  );
};
