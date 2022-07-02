import { organisms } from '@decipad/ui';
import { PlateComponent } from '@decipad/editor-types';
import { DraggableBlock } from '../block-management/index';

export const Image: PlateComponent = (props) => {
  return <organisms.Image draggableBlock={DraggableBlock} {...props} />;
};
