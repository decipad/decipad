import { ELEMENT_LIVE_CONNECTION, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { organisms } from '@decipad/ui';
import { useLiveConnection } from '@decipad/live-connect';
import { DraggableBlock } from '../block-management';

export const LiveConnection: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);

  const { type, value } = useLiveConnection(element.url);

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="codeLine" element={element}>
        {type && value && (
          <organisms.CodeResult
            type={type}
            value={value}
          ></organisms.CodeResult>
        )}
        {children}
      </DraggableBlock>
    </div>
  );
};
