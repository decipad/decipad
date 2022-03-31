import { molecules } from '@decipad/ui';
import {
  PlateComponent,
  ELEMENT_VARIABLE_DEF,
  ELEMENT_CAPTION,
} from '@decipad/editor-types';
import { useFocused } from 'slate-react';
import { Node } from 'slate';

export const Caption: PlateComponent = ({ element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(
      `Caption should be used to display only ${ELEMENT_CAPTION} elements`
    );
  }

  return <molecules.Caption>{children}</molecules.Caption>;
};
