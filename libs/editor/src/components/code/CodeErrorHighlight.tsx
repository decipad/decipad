import { molecules } from '@decipad/ui';
import { PlateComponent } from '../../types';

export const CodeErrorHighlight: PlateComponent = ({
  attributes,
  children,
  leaf,
}) => {
  return (
    <span {...attributes}>
      <molecules.CodeSyntaxErrorHighlight kind={leaf.kind}>
        {children}
      </molecules.CodeSyntaxErrorHighlight>
    </span>
  );
};
