import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_DATASET,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementMultipleType } from '@decipad/editor-utils';
import { useState } from 'react';
import { LiveConnectionCore } from './LiveConnectionCore';
import { LiveConnectionResultContextProvider } from '../contexts/LiveConnectionResultContext';
import { useRemoveAttachmentMutation } from '@decipad/graphql-client';

const hostnameRegex =
  /localhost|app\.decipad\.com|staging\.decipad\.com|dev\.decipad\.com|\d+\.staging.decipad.com/i;

const LiveConnection: PlateComponent = ({ attributes, children, element }) => {
  assertElementMultipleType(element, [
    ELEMENT_LIVE_CONNECTION,
    ELEMENT_LIVE_DATASET,
  ]);
  const [deleted, setDeleted] = useState(false);

  const [, removeAttachment] = useRemoveAttachmentMutation();

  return (
    <DraggableBlock
      blockKind="editorTable"
      element={element}
      {...attributes}
      onDelete={() => {
        setDeleted(true);

        const url = new URL(element.url);
        if (!hostnameRegex.test(url.hostname)) {
          return;
        }

        const attachmentId = element.url.split('/').at(-1);
        if (attachmentId == null) {
          return;
        }

        removeAttachment({ attachmentId });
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
