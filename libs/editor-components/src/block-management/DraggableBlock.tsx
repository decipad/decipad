import { ClientEventsContext } from '@decipad/client-events';
import {
  alwaysWritableElementTypes,
  ELEMENT_PARAGRAPH,
  ELEMENT_TABLE,
  MyEditor,
  MyElement,
  MyReactEditor,
  useTEditorRef,
} from '@decipad/editor-types';
import {
  clone,
  insertNodes,
  requirePathBelowBlock,
  useElementMutatorCallback,
} from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import {
  dndPreviewActions,
  useComputer,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import {
  DraggableBlock as UIDraggableBlock,
  EditorBlock,
  useMergedRef,
} from '@decipad/ui';
import {
  ELEMENT_CODE_LINE,
  findNodePath,
  focusEditor,
  getEndPoint,
  getNextNode,
  getNode,
  getNodeString,
  getPreviousNode,
  getStartPoint,
  hasNode,
  select,
  setSelection,
} from '@udecode/plate';
import copyToClipboard from 'copy-to-clipboard';
import { noop } from 'lodash';
import { nanoid } from 'nanoid';
import {
  ComponentProps,
  forwardRef,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useSelected } from 'slate-react';
import {
  createInsertElements,
  createInsertText,
  createRemoveNodes,
} from '@decipad/editor-ops';
import { BlockErrorBoundary } from '../BlockErrorBoundary';
import { BlockSelectable } from '../BlockSelection/BlockSelectable';
import { dndStore, useDnd, UseDndNodeOptions } from '../utils/useDnd';

type DraggableBlockProps = {
  readonly element: MyElement;
  readonly children: ReactNode;
  readonly dependencyId?: string | string[]; // block id
  readonly [key: string]: unknown; // For organisms.DraggableBlock
  readonly onceDeleted?: () => void;
  readonly hasPreviousSibling?: boolean; // used for code line blocks
} & Pick<
  ComponentProps<typeof UIDraggableBlock>,
  | 'blockKind'
  | 'disableDrag'
  | 'onDelete'
  | 'onTurnInto'
  | 'turnInto'
  | 'isCentered'
> &
  Pick<UseDndNodeOptions, 'accept' | 'getAxis' | 'onDrop'>;

type OnDelete = (() => void) | 'none' | undefined;

const defaultOnDelete = (
  editor: MyReactEditor,
  element: MyElement,
  parentOnDelete?: OnDelete
): void => {
  const path = findNodePath(editor, element);
  const onDelete = () => {
    const removeNodes = createRemoveNodes('DraggableBlock');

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

export const DraggableBlock: React.FC<DraggableBlockProps> = forwardRef<
  HTMLDivElement,
  DraggableBlockProps
>(
  (
    {
      children,
      element,
      onDelete: parentOnDelete,
      onceDeleted = noop,
      accept,
      getAxis,
      onDrop,
      hasPreviousSibling,
      isCentered,
      dependencyId,
      ...props
    },
    forwardedRef
  ) => {
    const [deleted, setDeleted] = useState(false);
    const editor = useTEditorRef();
    const readOnly = useIsEditorReadOnly();
    const computer = useComputer();

    const dependencyArray = Array.isArray(dependencyId)
      ? dependencyId
      : typeof dependencyId === 'string'
      ? [dependencyId]
      : [];

    const dependenciesForBlock = computer.blocksInUse$.use(...dependencyArray);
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

    useEffect(() => {
      if (!isDragging) {
        dndPreviewActions.draggingId('');
      }
    }, [isDragging]);

    const draggingIds = dndStore.use.draggingIds();

    const ref = useMergedRef(blockRef, forwardedRef);

    const event = useContext(ClientEventsContext);

    const onDelete = useCallback(() => {
      event({
        type: 'action',
        action: 'block deleted',
        props: { blockType: element.type },
      });
      setDeleted(true);
      defaultOnDelete(editor, element, parentOnDelete);
      onceDeleted();
    }, [editor, element, parentOnDelete, event, onceDeleted]);

    const onDuplicate = useCallback(() => {
      const insertElements = createInsertElements('DraggableBlock');
      const insertText = createInsertText('DraggableBlock');
      const path = findNodePath(editor, element);
      if (path) {
        const newEl = clone(computer)(element);
        insertElements(editor, newEl, {
          at: requirePathBelowBlock(editor, path),
        });
        event({
          type: 'action',
          action: 'block duplicated',
          props: { blockType: newEl.type },
        });
      }
    }, [computer, editor, element, event]);

    const onAdd = useCallback(() => {
      const path = findNodePath(editor, element);
      if (path === undefined) return;
      const entry = getPreviousNode(editor, {
        at: path,
      });
      const [prevNode] = entry || [];
      insertNodes(
        editor,
        {
          id: nanoid(),
          type:
            prevNode && (prevNode as MyElement).type === ELEMENT_CODE_LINE
              ? ELEMENT_CODE_LINE
              : ELEMENT_PARAGRAPH,
          children: [{ text: '' }],
        },
        {
          at: path,
        }
      );
      select(editor, path);
    }, [editor, element]);

    const onPlus = useCallback(() => {
      openSlashMenu(editor, element);
      event({
        type: 'action',
        action: 'click +',
        props: { blockType: element.type },
      });
    }, [editor, element, event]);

    const onCopyHref = useCallback(() => {
      const url = new URL(window.location.toString());
      url.hash = element.id;
      copyToClipboard(url.toString());
      event({
        type: 'action',
        action: 'copy block href',
        props: { blockType: element.type },
      });
    }, [element.id, element.type, event]);

    const onShowHide = useCallback(
      (a: 'show' | 'hide') => {
        if (a === 'show') {
          setIsHidden(false);
          event({
            type: 'action',
            action: 'show block',
            props: { blockType: element.type },
          });
        } else {
          setIsHidden(true);
          event({
            type: 'action',
            action: 'hide block',
            props: { blockType: element.type },
          });
        }
      },
      [element.type, event, setIsHidden]
    );

    const onMouseDown = useCallback(() => {
      if (element.type === ELEMENT_TABLE) {
        dndPreviewActions.draggingId(element.id);
      }
    }, [element.id, element.type]);

    // Only show the Blue line to add element on these conditions.
    // If its a nested element (Such as a list, don't show it in between).
    const nodePath = findNodePath(editor, element);
    const showLine =
      nodePath &&
      nodePath.length === 1 &&
      !(
        editor.children.length === 2 &&
        editor.children[1].children[0].text === ''
      );

    if (deleted) {
      return null;
    }
    if (readOnly) {
      return (
        <EditorBlock
          {...props}
          isHidden={element.isHidden}
          ref={ref}
          contentEditable={
            !readOnly || alwaysWritableElementTypes.includes(element.type)
          }
          suppressContentEditableWarning
        >
          <BlockErrorBoundary element={element}>{children}</BlockErrorBoundary>
        </EditorBlock>
      );
    }

    return (
      <UIDraggableBlock
        {...props}
        isHidden={element.isHidden}
        isSelected={selected}
        dragSource={dragRef}
        blockRef={ref}
        previewRef={previewRef}
        dropLine={dropLine || undefined}
        isBeingDragged={isDragging || draggingIds.has(element.id)}
        onMouseDown={onMouseDown}
        onDelete={onDelete}
        dependenciesForBlock={dependenciesForBlock}
        onDuplicate={onDuplicate}
        onShowHide={onShowHide}
        onAdd={onAdd}
        onPlus={onPlus}
        onCopyHref={isFlagEnabled('COPY_HREF') ? onCopyHref : undefined}
        showLine={showLine}
        isCentered={isCentered}
        hasPreviousSibling={hasPreviousSibling}
      >
        <BlockSelectable element={element}>
          <BlockErrorBoundary element={element}>{children}</BlockErrorBoundary>
        </BlockSelectable>
      </UIDraggableBlock>
    );
  }
);

const openSlashMenu = (editor: MyEditor, element: MyElement) => {
  const selectedBlock = editor.selection?.anchor.path[0];
  const selectedNode = selectedBlock ? getNode(editor, [selectedBlock]) : null;
  const selectedLine = selectedNode ? getNodeString(selectedNode) : null;
  const slashAlreadyCreated = selectedLine === '/' && selectedBlock;

  if (slashAlreadyCreated) {
    select(editor, getEndPoint(editor, [selectedBlock]));
    focusEditor(editor);
    return;
  }

  const path = findNodePath(editor, element);
  const currentLine = getNodeString(element);
  const isParagraph = element.type === ELEMENT_PARAGRAPH;

  if (!path) return;
  if (currentLine === '/') return;

  const createNewParagraph = currentLine || !isParagraph;

  if (createNewParagraph) {
    const nextNode = getNextNode(editor, { at: path });
    const [, nextPath] = nextNode || [];
    if (!nextPath) return;

    insertNodes(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_PARAGRAPH,
        children: [{ text: '/' }],
      },
      {
        at: nextPath,
      }
    );
    select(editor, getEndPoint(editor, nextPath));
    focusEditor(editor);
  } else {
    insertText(editor, '/', { at: path });
    select(editor, getEndPoint(editor, path));
    focusEditor(editor);
  }
};
