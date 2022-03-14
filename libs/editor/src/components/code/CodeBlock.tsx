import { ELEMENT_CODE_BLOCK } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import { PlateComponent } from '../../types';
import { DraggableBlock } from '../block-management';

export const CodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element || element.type !== ELEMENT_CODE_BLOCK) {
    throw new Error('CodeBlock is meant to render code block elements');
  }
  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeBlock is not a leaf');
  }

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="codeBlock" element={element}>
        <organisms.CodeBlock>{children}</organisms.CodeBlock>
      </DraggableBlock>
    </div>
  );
};
