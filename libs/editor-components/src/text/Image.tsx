import { ELEMENT_IMAGE, PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Image: PlateComponent = ({ attributes, element, children }) => {
  if (!element) {
    throw new Error('Image is not a leaf');
  }

  if (element?.type !== ELEMENT_IMAGE) {
    throw new Error('Image is meant to render image elements');
  }

  const { url, alt, desc } = element;

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <DraggableBlock blockKind="image" element={element}>
        <atoms.Image url={url} alt={alt} desc={desc} />
      </DraggableBlock>
    </div>
  );
};
