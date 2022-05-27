import {
  ELEMENT_IMAGE,
  PlateComponent,
  useTEditorState,
} from '@decipad/editor-types';
import { ImageElement } from '@udecode/plate';
import { DraggableBlock } from './block-management';

export const Image: PlateComponent = ({ attributes, element, children }) => {
  if (!element) {
    throw new Error('Image is not a leaf');
  }

  if (element?.type !== ELEMENT_IMAGE) {
    throw new Error('Image is meant to render image elements');
  }

  //  const { url, alt, desc } = element;

  return (
    <div {...attributes}>
      {children}
      <DraggableBlock blockKind="image" element={element}>
        <ImageElement
          editor={useTEditorState()}
          children={children}
          attributes={attributes}
          element={element}
          caption={{ placeholder: 'Description of your image...' }}
          resizableProps={{ minWidth: 150 }}
        ></ImageElement>
      </DraggableBlock>
    </div>
  );
};
