import { types } from '@decipad/editor-config';
import { ELEMENT_CODE_BLOCK } from '@decipad/editor-types';
import { organisms } from '@decipad/ui';
import { DraggableBlock } from '../../components';

export const CodeBlock: types.PlateComponent = ({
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
