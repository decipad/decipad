import { ELEMENT_DISPLAY, PlateComponent } from '@decipad/editor-types';

export const Display: PlateComponent = ({ attributes, element, children }) => {
  if (element?.type !== ELEMENT_DISPLAY) {
    throw new Error(`Expression is meant to render expression elements`);
  }

  return (
    <div {...attributes} contentEditable={false}>
      <div style={{ fontSize: 64, padding: '12px 4px 12px 4px' }}>
        {children}
      </div>
    </div>
  );
};
