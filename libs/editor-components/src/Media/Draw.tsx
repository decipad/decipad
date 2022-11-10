import { PlateComponent } from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { Draw as UIDraw } from '@decipad/ui';
import { DraggableBlock } from '../block-management/index';

export const Draw: PlateComponent = (props) => {
  const readOnly = useIsEditorReadOnly();

  return (
    <UIDraw draggableBlock={DraggableBlock} readOnly={readOnly} {...props} />
  );
};
