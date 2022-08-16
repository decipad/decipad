import { PlateComponent } from '@decipad/editor-types';
import { molecules } from '@decipad/ui';

export const LiveConnectionVarName: PlateComponent = ({
  attributes,
  children,
}) => {
  return (
    <div {...attributes}>
      <molecules.EditableTableCaption>
        {children}
      </molecules.EditableTableCaption>
    </div>
  );
};
