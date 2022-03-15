import { types, components } from '@decipad/editor-config';
import { ELEMENT_CODE_BLOCK } from '@decipad/editor-types';
import { useResults } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';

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

  const { blockResults } = useResults();
  const { children: lines } = element;

  // A code block has at least one line.
  const lastLineId = lines[lines.length - 1].id ?? '';
  const lastLine = blockResults?.[lastLineId]?.results?.[0];
  return (
    <div {...attributes}>
      <components.DraggableBlock blockKind="codeBlock" element={element}>
        <organisms.CodeBlock expandedResult={lastLine}>
          {children}
        </organisms.CodeBlock>
      </components.DraggableBlock>
    </div>
  );
};
