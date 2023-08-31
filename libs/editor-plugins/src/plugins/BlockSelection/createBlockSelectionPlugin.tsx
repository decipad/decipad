import { MyPlatePlugin } from '@decipad/editor-types';
import {
  BlockSelectionArea,
  BlockStartArea,
  createBlockSelectionPlugin as _createBlockSelectionPlugin,
} from '@udecode/plate-selection';

export const createBlockSelectionPlugin = (): MyPlatePlugin =>
  _createBlockSelectionPlugin({
    renderAboveEditable: ({ children }) => (
      <BlockSelectionArea getBoundaries={() => ['html']}>
        <BlockStartArea
          options={{
            placement: 'left',
            size: '50vw',
          }}
          style={{
            top: -104,
            zIndex: 1,
          }}
        />
        <BlockStartArea
          options={{
            placement: 'right',
            size: '50vw',
          }}
          style={{
            top: -104,
            zIndex: 1,
          }}
        />
        {children}
      </BlockSelectionArea>
    ),
    inject: {
      // BlockSelectable is rendered below DraggableBlock
      aboveComponent: null,
    },
  });
