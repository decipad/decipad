import { atoms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';

export const InlineVariable: PlateComponent = ({ attributes, children }) => {
  return (
    <span {...attributes}>
      <atoms.InlineVariable result={'...'}>{children}</atoms.InlineVariable>
    </span>
  );
};
