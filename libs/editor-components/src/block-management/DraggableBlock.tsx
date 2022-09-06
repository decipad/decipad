import {
  alwaysWritableElementTypes,
  MyElement,
  MyReactEditor,
  useTEditorState,
} from '@decipad/editor-types';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { atoms, organisms } from '@decipad/ui';
import {
  deleteText,
  findNodePath,
  getStartPoint,
  hasNode,
  setSelection,
} from '@udecode/plate';
import {
  ComponentProps,
  ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { useDnd, UseDndNodeOptions } from '../utils/useDnd';

type DraggableBlockProps = {
  readonly element: MyElement;
  readonly children: ReactNode;
} & Pick<
  ComponentProps<typeof organisms.DraggableBlock>,
  'blockKind' | 'onDelete'
> &
  Pick<UseDndNodeOptions, 'accept' | 'getAxis' | 'onDrop'>;

type OnDelete = (() => void) | false | undefined;

const defaultOnDelete = (
  editor: MyReactEditor,
  element: MyElement,
  parentOnDelete?: OnDelete
): void => {
  const path = findNodePath(editor, element);

  const onDelete = () => {
    if (path) {
      deleteText(editor, {
        at: path,
        unit: 'block',
      });
      if (hasNode(editor, path)) {
        const point = getStartPoint(editor, path);
        setSelection(editor, {
          anchor: point,
          focus: point,
        });
      }
    }
  };

  if (path) {
    typeof parentOnDelete === 'function' ? parentOnDelete() : onDelete();
  }
};

export const DraggableBlock: React.FC<DraggableBlockProps> = ({
  children,
  element,
  onDelete: parentOnDelete,
  accept,
  getAxis,
  onDrop,
  ...props
}) => {
  const [deleted, setDeleted] = useState(false);
  const editor = useTEditorState();
  const readOnly = useIsEditorReadOnly();

  const blockRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const { dragRef, dropLine, isDragging } = useDnd({
    accept,
    element,
    getAxis,
    onDrop,
    previewRef,
    nodeRef: blockRef,
  });

  const onDelete = useCallback(() => {
    setDeleted(true);
    defaultOnDelete(editor, element, parentOnDelete);
  }, [parentOnDelete, editor, element]);

  if (deleted) {
    return <></>;
  }
  if (readOnly) {
    return (
      <div
        contentEditable={
          !readOnly || alwaysWritableElementTypes.includes(element.type)
        }
        suppressContentEditableWarning
      >
        <atoms.EditorBlock blockKind={props.blockKind}>
          <BlockErrorBoundary>{children}</BlockErrorBoundary>
        </atoms.EditorBlock>
      </div>
    );
  }

  return (
    <organisms.DraggableBlock
      {...props}
      dragSource={dragRef}
      blockRef={blockRef}
      previewRef={previewRef}
      dropLine={dropLine || undefined}
      isBeingDragged={isDragging}
      onDelete={parentOnDelete === false ? false : onDelete}
    >
      <BlockErrorBoundary>{children}</BlockErrorBoundary>
    </organisms.DraggableBlock>
  );
};
