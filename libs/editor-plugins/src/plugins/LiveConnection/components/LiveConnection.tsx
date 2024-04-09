import { DraggableBlock } from '@decipad/editor-components';
import type { PlateComponent } from '@decipad/editor-types';
import {
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
} from '@decipad/editor-types';
import {
  assertElementMultipleType,
  useDeleteAttachment,
} from '@decipad/editor-utils';
import { useState } from 'react';
import { LiveConnectionCore } from './LiveConnectionCore';
import { LiveConnectionResultContextProvider } from '../contexts/LiveConnectionResultContext';

const LiveConnection: PlateComponent = ({ attributes, children, element }) => {
  assertElementMultipleType(element, [
    ELEMENT_LIVE_CONNECTION,
    ELEMENT_LIVE_DATASET,
  ]);
  const [deleted, setDeleted] = useState(false);
  const { onDeleteAttachment } = useDeleteAttachment(element.url);

  return (
    <DraggableBlock
      blockKind="editorTable"
      element={element}
      {...attributes}
      onDelete={() => {
        setDeleted(true);
        if (
          element.type === ELEMENT_LIVE_CONNECTION &&
          (element.source === 'json' || element.source === 'csv')
        ) {
          const url = new URL(element.url);
          if (url.origin === window.location.origin) {
            onDeleteAttachment();
          }
        }
      }}
      dependencyId={element.id}
    >
      <LiveConnectionResultContextProvider>
        {children}
        <LiveConnectionCore element={element} deleted={deleted} />
      </LiveConnectionResultContextProvider>
    </DraggableBlock>
  );
};

// use export default for React.lazy
export default LiveConnection;
