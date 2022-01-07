import { organisms, useResults } from '@decipad/ui';
import { PlatePluginComponent } from '@udecode/plate';

export const CodeBlock: PlatePluginComponent = ({
  attributes,
  children,
  element,
}) => {
  const { blockResults } = useResults();
  const { children: lines } = element;

  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeBlock is not a leaf');
  }

  // A code block has at least one line.
  const lastLineId = lines[lines.length - 1].id;
  const lastLine = blockResults?.[lastLineId]?.results?.[0];
  return (
    <organisms.CodeBlock expandedResult={lastLine} slateAttrs={attributes}>
      {children}
    </organisms.CodeBlock>
  );
};
