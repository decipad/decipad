import { MyPlatePlugin } from '@decipad/editor-types';
import {
  BlockSelectionArea,
  BlockStartArea,
  createBlockSelectionPlugin as _createBlockSelectionPlugin,
} from '@udecode/plate-selection';

export const createBlockSelectionPlugin = (): MyPlatePlugin =>
  _createBlockSelectionPlugin({
    renderAboveEditable: ({ children }) => (
      <BlockSelectionArea
        getBoundaries={() => ['html']}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <BlockStartArea
          placement="left"
          style={{
            top: -104,
            position: 'relative',
            flexGrow: 1,
            height: 'auto',
            marginRight: 48,
          }}
        />
        {children}
        <BlockStartArea
          placement="right"
          style={{
            top: -104,
            position: 'relative',
            flexGrow: 1,
            height: 'auto',
          }}
        />
      </BlockSelectionArea>
    ),
  });
