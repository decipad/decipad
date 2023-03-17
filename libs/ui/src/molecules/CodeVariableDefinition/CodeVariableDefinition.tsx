import { SerializedType } from '@decipad/computer';
import {
  CellValueType,
  MyEditor,
  useTPlateEditorRef,
  useTPlateSelectors,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import {
  HTMLAttributes,
  MouseEvent,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  findEventRange,
  findNodePath,
  focusEditor,
  getStartPoint,
  someNode,
  TElement,
  useElement,
} from '@udecode/plate';
import { Location } from 'slate';
import { Formula, Number } from '../../icons';
import { cssVar } from '../../primitives';
import { codeBlock } from '../../styles';
import { hideOnPrint } from '../../styles/editor-layout';
import { getTypeIcon } from '../../utils';

const varStyles = (type: 'simple' | 'formula') =>
  css(codeBlock.structuredVariableStyles, {
    padding: '4px 8px',
    borderRadius: '6px',
    background:
      type === 'formula'
        ? cssVar('structuredCalculationVariableColor')
        : cssVar('structuredCalculationSimpleColor'),
    display: 'flex',
    alignItems: 'center',
    overflowWrap: 'anywhere',
    maxWidth: '174px',
    whiteSpace: 'normal',
    '@media print': {
      background: 'unset',
    },
  });

const iconStyles = css({
  display: 'inline-flex',
  verticalAlign: 'text-top',
  height: '16px',
  width: '16px',
  marginRight: '4px',
});

const emptyStyles = css({
  '::after': {
    display: 'inline',
    content: '" "',
  },
  // Slate creates a <br> for us. Pls no
  br: { display: 'none' },
});

const formulaIconStyles = css([
  hideOnPrint,
  {
    position: 'absolute',
    left: '-18px',
    width: '16px',
    height: '100%',
    display: 'grid',
    alignItems: 'center',
  },
]);

interface NonInteractiveCodeVariableProps {
  readonly children: ReactNode;
  readonly empty: boolean;
  readonly type?: SerializedType | CellValueType;
  readonly isValue?: boolean;
  readonly onDragStartInlineResult?: (e: React.DragEvent) => void;
  readonly onDragEnd?: (e: React.DragEvent) => void;
}

const CodeVariableDefinitionEffects = ({
  onEditorChange,
}: {
  onEditorChange: () => void;
}) => {
  const keyEditor = useTPlateSelectors().keyEditor();

  useEffect(() => {
    onEditorChange();
  }, [keyEditor, onEditorChange]);

  return null;
};

export const shouldResetContentEditable = (
  editor: MyEditor,
  id: string,
  contentEditable: boolean
) => {
  if (!contentEditable) return false;

  return !someNode(editor, {
    match: {
      id,
    },
  });
};

export const focusMouseEventLocation = (
  editor: MyEditor,
  element: TElement,
  event: MouseEvent<HTMLSpanElement>
) => {
  let target: Location | undefined = findEventRange(editor, event);
  if (!target) {
    const at = findNodePath(editor, element);
    if (!at) return;

    target = getStartPoint(editor, at);
    if (!target) return;
  }

  focusEditor(editor, target);
};

export const getCodeVariableDefinitionRootProps = (
  editor: MyEditor,
  {
    contentEditable,
    element,
    onDragEnd,
    onDragStartInlineResult,
    setContentEditable,
    setGrabbing,
  }: {
    contentEditable: boolean;
    element: TElement;
    setGrabbing: (grabbing: boolean) => void;
    setContentEditable: (editable: boolean) => void;
    onDragStartInlineResult?: (e: React.DragEvent<HTMLSpanElement>) => void;
    onDragEnd?: (e: React.DragEvent<HTMLSpanElement>) => void;
  }
): HTMLAttributes<HTMLSpanElement> => {
  if (contentEditable) {
    return {};
  }

  return {
    draggable: true,
    onDragStart: (e: React.DragEvent<HTMLSpanElement>) => {
      onDragStartInlineResult?.(e);
      setGrabbing(true);
    },
    onDragEnd: (e: React.DragEvent<HTMLSpanElement>) => {
      onDragEnd?.(e);
      setGrabbing(false);
    },
    onClick: (event: React.MouseEvent<HTMLSpanElement>) => {
      setContentEditable(true);
      focusMouseEventLocation(
        editor,
        element,
        event as MouseEvent<HTMLSpanElement>
      );
    },
  };
};

export const CodeVariableDefinition = ({
  isValue = true,
  empty,
  children,
  type,
  onDragStartInlineResult,
  onDragEnd,
}: NonInteractiveCodeVariableProps) => {
  const editor = useTPlateEditorRef();
  const [contentEditable, setContentEditable] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const Icon = useMemo(() => (type ? getTypeIcon(type) : Number), [type]);

  const element = useElement();

  const onEditorChange = useCallback(() => {
    if (
      shouldResetContentEditable(editor, element.id as string, contentEditable)
    ) {
      setContentEditable(false);
    }
  }, [contentEditable, editor, element.id]);

  const rootProps: HTMLAttributes<HTMLSpanElement> = useMemo(
    () =>
      getCodeVariableDefinitionRootProps(editor, {
        contentEditable,
        element,
        onDragEnd,
        onDragStartInlineResult,
        setContentEditable,
        setGrabbing,
      }),
    [contentEditable, editor, element, onDragEnd, onDragStartInlineResult]
  );

  return (
    <span
      css={[
        varStyles(isValue ? 'simple' : 'formula'),
        empty && emptyStyles,
        !contentEditable &&
          onDragStartInlineResult && {
            cursor: 'grab',
          },
        !contentEditable && grabbing && { cursor: 'grabbing' },
      ]}
      contentEditable={contentEditable}
      {...rootProps}
    >
      <CodeVariableDefinitionEffects onEditorChange={onEditorChange} />
      {!isValue && (
        <span css={[formulaIconStyles]}>
          <Formula />
        </span>
      )}
      <span css={Icon && [hideOnPrint, iconStyles]} contentEditable={false}>
        {Icon && <Icon />}
      </span>
      <span>{children}</span>
    </span>
  );
};
