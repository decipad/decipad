import { organisms } from '@decipad/ui';
import { PlateComponent } from '../../utils/components';

export const CodeBlock: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (!element) {
    throw new Error('CodeBlock is not a leaf');
  }

  if ('data-slate-leaf' in attributes) {
    throw new Error('CodeBlock is not a leaf');
  }

  // A code block has at least one line.
  return (
    <div {...attributes}>
      <organisms.CodeBlock>{children}</organisms.CodeBlock>
    </div>
  );
};
