import { useResult } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { ELEMENT_CODE_BLOCK } from '../../elements';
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

  const { children: lines } = element;
  const lastLineId = lines[lines.length - 1].id ?? '';

  const inBlockResult = useResult(lastLineId);

  // A code block has at least one line.
  const lastLine = inBlockResult?.results?.[0];
  return (
    <div {...attributes}>
      <DraggableBlock blockKind="codeBlock" element={element}>
        <organisms.CodeBlock expandedResult={lastLine}>
          {children}
        </organisms.CodeBlock>
      </DraggableBlock>
    </div>
  );
};
