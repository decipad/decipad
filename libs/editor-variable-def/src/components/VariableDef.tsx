import { organisms } from '@decipad/ui';
import { PlateComponent, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';

export const VariableDef: PlateComponent = ({ element, children }) => {
  if (element?.type !== ELEMENT_VARIABLE_DEF) {
    throw new Error(
      `Variable should be used to display only ${ELEMENT_VARIABLE_DEF} elements`
    );
  }
  return <organisms.VariableEditor>{children}</organisms.VariableEditor>;
};
