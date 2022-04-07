import { atoms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';
import { divider } from 'libs/ui/src/styles/block-alignment';
import { css } from '@emotion/react';
import { DraggableBlock } from '../block-management';

export const Divider: PlateComponent = ({ attributes, element }) => {
  if (!element) {
    throw new Error('Divider is not a leaf');
  }

  return (
    <div
      {...attributes}
      css={css({
        width: `min(100%, ${divider.desiredWidth}px)`,
        margin: 'auto',
        paddingTop: `${divider.paddingTop}`,
      })}
      contentEditable={false}
    >
      <DraggableBlock blockKind="paragraph" element={element}>
        <atoms.Divider></atoms.Divider>
      </DraggableBlock>
    </div>
  );
};
