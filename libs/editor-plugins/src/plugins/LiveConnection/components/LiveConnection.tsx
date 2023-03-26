import { DraggableBlock } from '@decipad/editor-components';
import { ELEMENT_LIVE_CONNECTION, PlateComponent } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useCallback, useState } from 'react';
import { Subject } from 'rxjs';
import { ImportResult } from '@decipad/import';
import { LiveConnectionCore } from './LiveConnectionCore';
import { LiveConnectionResultContext } from '../contexts/LiveConnectionResultContext';

const LiveConnection: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);
  const [deleted, setDeleted] = useState(false);
  const onceDeleted = useCallback(() => setDeleted(true), []);
  const [resultContextValue] = useState(() => new Subject<ImportResult>());

  return (
    <DraggableBlock
      blockKind="editorTable"
      element={element}
      {...attributes}
      onceDeleted={onceDeleted}
      dependencyId={element.id}
    >
      {children}
      <LiveConnectionResultContext.Provider value={resultContextValue}>
        <LiveConnectionCore element={element} deleted={deleted} />
      </LiveConnectionResultContext.Provider>
    </DraggableBlock>
  );
};

// use export default for React.lazy
export default LiveConnection;
