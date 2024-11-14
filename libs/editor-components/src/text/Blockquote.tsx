import type { PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { Blockquote as UIBlockquote } from '@decipad/ui';
import { DraggableBlock } from '../block-management';

export const Blockquote: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, 'blockquote');

  return (
    <DraggableBlock
      blockKind="blockquote"
      element={element}
      spreadableProps={attributes}
    >
      <UIBlockquote>{children}</UIBlockquote>
    </DraggableBlock>
  );
};

