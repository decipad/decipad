import { molecules } from '@decipad/ui';
import { PlateComponent, ELEMENT_CAPTION } from '@decipad/editor-types';
import { Node } from 'slate';
import { useSelected } from 'slate-react';

export const Caption: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_CAPTION) {
    throw new Error(
      `Caption should be used to display only ${ELEMENT_CAPTION} elements`
    );
  }

  const focused = useSelected();

  return (
    <div {...attributes}>
      <molecules.Caption
        focused={focused}
        empty={Node.string(element).length === 0}
      >
        {children}
      </molecules.Caption>
    </div>
  );
};
