import { FC } from 'react';
import { useEditorExternalRefContext } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import {
  ELEMENT_LIVE_CONNECTION,
  LiveConnectionElement,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { atoms, molecules, organisms } from '@decipad/ui';
import { useLiveConnection } from '@decipad/live-connect';
import { DraggableBlock } from '../block-management';
import { BlockErrorBoundary } from '../BlockErrorBoundary';

interface LiveConnectionInnerProps {
  element: LiveConnectionElement;
}

const LiveConnectionInner: FC<LiveConnectionInnerProps> = ({ element }) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);
  const editor = useTEditorRef();
  const externalData = useEditorExternalRefContext();

  const { error, result } = useLiveConnection({
    blockId: element.id,
    variableName: getNodeString(element.children[0]),
    url: element.url,
    source: element.source,
    externalData,
    useFirstRowAsHeader: element.isFirstRowHeaderRow,
  });
  if (error) {
    console.error(error);
  }

  const setIsFirstRowHeader = useElementMutatorCallback(
    editor,
    element,
    'isFirstRowHeaderRow'
  );

  return (
    <div contentEditable={false}>
      {result && (
        <organisms.CodeResult
          type={result.type}
          value={result.value}
          variant="block"
          isLiveResult
          firstTableRowControls={
            <molecules.ImportTableRowControls
              isFirstRow={!element.isFirstRowHeaderRow}
              toggleFirstRowIsHeader={setIsFirstRowHeader}
            />
          }
        ></organisms.CodeResult>
      )}
      {error && <atoms.CodeError message={error.message} url="/docs" />}
      {!error && !result && <atoms.Spinner />}
    </div>
  );
};

export const LiveConnection: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);

  return (
    <div {...attributes}>
      <DraggableBlock blockKind="editorTable" element={element}>
        <BlockErrorBoundary element={element}>
          {children}
          <LiveConnectionInner element={element} />
        </BlockErrorBoundary>
      </DraggableBlock>
    </div>
  );
};
