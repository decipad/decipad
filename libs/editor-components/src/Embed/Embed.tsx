import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_MEDIA_EMBED, PlateComponent } from '@decipad/editor-types';
import { atoms } from '@decipad/ui';

export const Embed: PlateComponent = ({ attributes, element, children }) => {
  if (!element || element.type !== ELEMENT_MEDIA_EMBED) {
    throw new Error('Embed is meant to render cat videos from youtube');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('Embed is not a leaf');
  }
  const { url } = element;

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <DraggableBlock element={element} blockKind="embed">
        <atoms.Embed url={url} />
      </DraggableBlock>
    </div>
  );
};
