import {
  alwaysWritableElementTypes,
  MyElement,
  MyReactEditor,
  useTEditorRef,
  ELEMENT_PARAGRAPH,
  ParagraphElement,
} from '@decipad/editor-types';
import { useComputer, useIsEditorReadOnly } from '@decipad/react-contexts';
import { atoms, organisms } from '@decipad/ui';
import {
  findNodePath,
  getStartPoint,
  hasNode,
  insertElements,
  removeNodes,
  insertNodes,
  select,
  setSelection,
} from '@udecode/plate';
import {
  ComponentProps,
  ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react';
import copyToClipboard from 'copy-to-clipboard';
import {
  clone,
  requirePathBelowBlock,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { useSelected } from 'slate-react';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { useDnd, UseDndNodeOptions } from '../utils/useDnd';

type DraggableBlockProps = {
  readonly element: MyElement;
  readonly children: ReactNode;
  readonly [key: string]: unknown; // For organisms.DraggableBlock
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
      removeNodes(editor, {
        at: path,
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
  const editor = useTEditorRef();
  const readOnly = useIsEditorReadOnly();
  const computer = useComputer();

  const selected = useSelected();
  const setIsHidden = useElementMutatorCallback(editor, element, 'isHidden');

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

  const onDuplicate = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path) {
      const newEl = clone(computer, element);
      insertElements(editor, newEl, {
        at: requirePathBelowBlock(editor, path),
      });
    }
  }, [computer, editor, element]);

  const onAdd = useCallback(() => {
    const path = findNodePath(editor, element);
    if (path === undefined) return;
    insertNodes(
      editor,
      {
        type: ELEMENT_PARAGRAPH,
        children: [{ text: '' }],
      } as unknown as ParagraphElement,
      {
        at: path,
      }
    );
    select(editor, path);
  }, [editor, element]);

  const onCopyHref = useCallback(() => {
    const url = new URL(window.location.toString());
    url.hash = element.id;
    copyToClipboard(url.toString());
  }, [element.id]);

  if (deleted || (readOnly && element.isHidden)) {
    return null;
  }
  if (readOnly) {
    return (
      <atoms.EditorBlock
        {...props}
        contentEditable={
          !readOnly || alwaysWritableElementTypes.includes(element.type)
        }
        suppressContentEditableWarning
      >
        <BlockErrorBoundary element={element}>{children}</BlockErrorBoundary>
      </atoms.EditorBlock>
    );
  }

  return (
    <organisms.DraggableBlock
      {...props}
      isHidden={element.isHidden}
      isSelected={selected}
      dragSource={dragRef}
      blockRef={blockRef}
      previewRef={previewRef}
      dropLine={dropLine || undefined}
      isBeingDragged={isDragging}
      onDelete={parentOnDelete === false ? false : onDelete}
      onDuplicate={onDuplicate}
      onShowHide={(a) => {
        a === 'show' ? setIsHidden(false) : setIsHidden(true);
      }}
      onAdd={onAdd}
      onCopyHref={onCopyHref}
      showLine={
        !(
          editor.children.length === 2 &&
          editor.children[1].children[0].text === ''
        )
      }
    >
      <BlockErrorBoundary element={element}>{children}</BlockErrorBoundary>
    </organisms.DraggableBlock>
  );
};
