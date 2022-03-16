import { atoms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';

export const ListItem: PlateComponent = ({ attributes, children }) => {
  return (
    <div {...attributes}>
      <atoms.ListItem>{children}</atoms.ListItem>
    </div>
  );
};
