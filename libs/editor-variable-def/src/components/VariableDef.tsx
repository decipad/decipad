import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_VARIABLE_DEF } from '@decipad/editor-types';
import { useFocused } from 'slate-react';
import { Node } from 'slate';

export const VariableDef: PlateComponent = ({ element, children }) => {
  if (element?.type !== ELEMENT_VARIABLE_DEF) {
    throw new Error(
      `Variable should be used to display only ${ELEMENT_VARIABLE_DEF} elements`
    );
  }
  const expression = element.children[1];
  const empty = Node.string(expression).length > 0;
  const focused = useFocused();
  return (
    <molecules.VariableDef focused={focused} empty={empty}>
      {children}
    </molecules.VariableDef>
  );
};
