import { atoms } from '@decipad/ui';
import { PlateComponent, ELEMENT_SLIDER } from '@decipad/editor-types';

export const Slider: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_SLIDER) {
    throw new Error(`Slider is meant to render slider elements`);
  }

  return (
    <div {...attributes}>
      {children}
      <atoms.Slider {...element} />
    </div>
  );
};
