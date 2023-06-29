/* eslint decipad/css-prop-named-variable: 0 */
import { SerializedType } from '@decipad/computer';
import { CellValueType, MyEditor } from '@decipad/editor-types';
import {
  useEditorStylesContext,
  useThemeFromStore,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  TElement,
  eventEditorSelectors,
  findEventRange,
  findNodePath,
  focusEditor,
  getStartPoint,
  someNode,
} from '@udecode/plate';
import {
  HTMLAttributes,
  MouseEvent,
  MouseEventHandler,
  ReactNode,
  useMemo,
  useState,
} from 'react';
import { Location } from 'slate';
import { Formula, Number } from '../../icons';
import {
  cssVar,
  setCssVar,
  strongOpacity,
  transparency,
} from '../../primitives';
import { codeBlock } from '../../styles';
import { hideOnPrint } from '../../styles/editor-layout';
import { AvailableSwatchColor, getTypeIcon, swatchesThemed } from '../../utils';

const varStyles = css(codeBlock.structuredVariableStyles, {
  color: cssVar('normalTextColor'),
  padding: '4px 8px',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  overflowWrap: 'anywhere',
  maxWidth: '174px',
  wordBreak: 'break-word',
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

const iconColorStyles = css({
  mixBlendMode: 'luminosity',
  svg: {
    ...setCssVar('currentTextColor', cssVar('normalTextColor')),
  },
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
  readonly contentEditable: boolean;
  readonly type?: SerializedType | CellValueType;
  readonly readOnly?: boolean;
  readonly isValue?: boolean;
  readonly onClick?: MouseEventHandler<HTMLSpanElement>;
  readonly onDragStartInlineResult?: (e: React.DragEvent) => void;
  readonly onDragEnd?: (e: React.DragEvent) => void;
}

export const shouldResetContentEditable = (
  editor: MyEditor,
  id: string,
  contentEditable: boolean
) => {
  if (!editor.selection) return false;
  if (eventEditorSelectors.blur() && !contentEditable) return false;

  const hasNode = someNode(editor, {
    match: {
      id,
    },
  });

  if (!contentEditable) {
    if (hasNode) {
      return true;
    }
  } else if (!hasNode) {
    return false;
  }

  return null;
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

export const getCodeVariableDefinitionRootProps = ({
  contentEditable,
  onDragEnd,
  onDragStartInlineResult,
  onClick,
  setGrabbing,
}: {
  contentEditable: boolean;
  setGrabbing: (grabbing: boolean) => void;
  onClick?: MouseEventHandler<HTMLSpanElement>;
  onDragStartInlineResult?: (e: React.DragEvent<HTMLSpanElement>) => void;
  onDragEnd?: (e: React.DragEvent<HTMLSpanElement>) => void;
}): HTMLAttributes<HTMLSpanElement> => {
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
    onClick,
  };
};

export const CodeVariableDefinition = ({
  isValue = true,
  empty,
  children,
  type,
  readOnly,
  contentEditable,
  onClick,
  onDragStartInlineResult,
  onDragEnd,
}: NonInteractiveCodeVariableProps) => {
  const [grabbing, setGrabbing] = useState(false);
  const Icon = useMemo(() => (type ? getTypeIcon(type) : Number), [type]);

  // refactor before merge
  const { color } = useEditorStylesContext();
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = swatchesThemed(darkTheme);
  const bubbleColor = color && baseSwatches[color as AvailableSwatchColor];
  const lightBgColor = bubbleColor
    ? bubbleColor.hex
    : cssVar('strongHighlightColor');
  const darkBgColor = bubbleColor
    ? transparency(bubbleColor, strongOpacity).rgba
    : cssVar('strongHighlightColor');
  const backgroundColor = darkTheme ? darkBgColor : lightBgColor;

  const rootProps: HTMLAttributes<HTMLSpanElement> = useMemo(
    () =>
      getCodeVariableDefinitionRootProps({
        contentEditable,
        onDragEnd,
        onDragStartInlineResult,
        onClick,
        setGrabbing,
      }),
    [onClick, contentEditable, onDragEnd, onDragStartInlineResult]
  );

  return (
    <span
      css={[
        varStyles,
        { backgroundColor },
        empty && emptyStyles,
        !contentEditable &&
          onDragStartInlineResult && {
            cursor: 'grab',
          },
        !contentEditable && grabbing && { cursor: 'grabbing' },
      ]}
      contentEditable={!readOnly && contentEditable}
      {...rootProps}
    >
      {!isValue && (
        <span css={[formulaIconStyles, iconColorStyles]}>
          <Formula />
        </span>
      )}
      <span
        css={Icon && [hideOnPrint, iconStyles, iconColorStyles]}
        contentEditable={false}
      >
        {Icon && <Icon />}
      </span>
      <span css={{ mixBlendMode: 'luminosity' }}>{children}</span>
    </span>
  );
};
