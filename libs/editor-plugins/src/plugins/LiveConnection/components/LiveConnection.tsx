import { FC, useCallback, useEffect } from 'react';
import { getNodeString, insertText, setNodes } from '@udecode/plate';
import {
  ELEMENT_LIVE_CONNECTION,
  LiveConnectionElement,
  PlateComponent,
  TableCellType,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  assertElementType,
  useElementMutatorCallback,
  useElementRef,
  useNodePath,
} from '@decipad/editor-utils';
import { CodeError, LiveConnectionResult, Spinner } from '@decipad/ui';
import { useLiveConnection } from '@decipad/live-connect';
import { useComputer } from '@decipad/react-contexts';
import { DraggableBlock, BlockErrorBoundary } from '@decipad/editor-components';
import { varNamify } from '@decipad/utils';

interface LiveConnectionInnerProps {
  element: LiveConnectionElement;
}

const LiveConnectionInner: FC<LiveConnectionInnerProps> = ({ element }) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);
  const editor = useTEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const { error, result } = useLiveConnection(computer, {
    blockId: element.id,
    url: element.url,
    source: element.source,
    useFirstRowAsHeader: element.isFirstRowHeaderRow,
    columnTypeCoercions: element.columnTypeCoercions,
  });

  const onChangeColumnType = useCallback(
    (columnIndex: number, type: TableCellType) => {
      if (path) {
        setNodes<LiveConnectionElement>(
          editor,
          {
            columnTypeCoercions: {
              ...element.columnTypeCoercions,
              [columnIndex]: type,
            },
          },
          { at: path }
        );
      }
    },
    [editor, element.columnTypeCoercions, path]
  );

  const elementRef = useElementRef(element);
  const setIsFirstRowHeader = useElementMutatorCallback(
    editor,
    elementRef,
    'isFirstRowHeaderRow'
  );

  // sync connection metadata title if needed
  useEffect(() => {
    if (path && result) {
      const caption = element.children[0];
      const currentTitle = getNodeString(caption);
      if (!currentTitle) {
        const newTitle = result.meta?.title || 'LiveConnection';
        insertText(
          editor,
          computer.getAvailableIdentifier(varNamify(newTitle), 1),
          { at: [...path, 0] }
        );
      }
    }
  }, [computer, editor, element.children, path, result]);

  const computerResult = result?.result;

  return (
    <div contentEditable={false}>
      {computerResult && (
        <LiveConnectionResult
          result={computerResult}
          isFirstRowHeaderRow={element.isFirstRowHeaderRow}
          setIsFirstRowHeader={setIsFirstRowHeader}
          onChangeColumnType={onChangeColumnType}
        ></LiveConnectionResult>
      )}
      {error && <CodeError message={error.message} url="/docs" />}
      {!error && !result && <Spinner />}
    </div>
  );
};

const LiveConnection: PlateComponent = ({ attributes, children, element }) => {
  assertElementType(element, ELEMENT_LIVE_CONNECTION);

  return (
    <DraggableBlock blockKind="editorTable" element={element} {...attributes}>
      <BlockErrorBoundary element={element}>
        {children}
        <LiveConnectionInner element={element} />
      </BlockErrorBoundary>
    </DraggableBlock>
  );
};

// use export default for React.lazy
export default LiveConnection;
