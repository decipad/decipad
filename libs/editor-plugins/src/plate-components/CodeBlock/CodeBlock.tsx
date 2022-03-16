import { PlateComponent, CodeBlockElement } from '@decipad/editor-types';
import { useResults } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';
import { DraggableBlock } from '@decipad/editor-components';

export const CodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  const { blockResults } = useResults();
  const { children: lines } = element as CodeBlockElement;

  // A code block has at least one line.
  const lastLineId = lines[lines.length - 1].id ?? '';
  const lastLine = blockResults?.[lastLineId]?.results?.[0];
  return (
    <div {...attributes}>
      <DraggableBlock
        blockKind="codeBlock"
        element={element as CodeBlockElement}
      >
        <organisms.CodeBlock expandedResult={lastLine}>
          {children}
        </organisms.CodeBlock>
      </DraggableBlock>
    </div>
  );
};
