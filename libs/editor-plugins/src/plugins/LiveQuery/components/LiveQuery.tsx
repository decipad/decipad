import { DraggableBlock } from '@decipad/editor-components';
import {
  ELEMENT_LIVE_QUERY,
  LiveDataSetElement,
  PlateComponent,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { useEditorSelector } from '@decipad/react-contexts';
import { findNodePath, getParentNode } from '@udecode/plate';
import { useCallback, useState } from 'react';
import { LiveQueryCore } from './LiveQueryCore';

const LiveConnection: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_LIVE_QUERY);
  const [deleted, setDeleted] = useState(false);
  const onceDeleted = useCallback(() => setDeleted(true), []);

  const parent = useEditorSelector(
    useCallback(
      (editor) => {
        const path = findNodePath(editor, element);
        if (path) {
          return getParentNode<LiveDataSetElement>(editor, path);
        }
        return undefined;
      },
      [element]
    )
  );
  console.log('parent?.[0]: ', parent?.[0]);

  return (
    <DraggableBlock
      blockKind="editorTable"
      element={element}
      {...attributes}
      onceDeleted={onceDeleted}
      dependencyId={element.id}
    >
      {children}
      <LiveQueryCore
        element={element}
        deleted={deleted}
        showLiveQueryResults={!parent?.[0].hideLiveryQueryResults}
      />
    </DraggableBlock>
  );
};

// use export default for React.lazy
export default LiveConnection;
