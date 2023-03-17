import { SerializedType } from '@decipad/computer';
import { CellValueType, useTPlateSelectors } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  findEventRange,
  findNodePath,
  focusEditor,
  getStartPoint,
  someNode,
  useElement,
  usePlateEditorRef,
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

export const CodeVariableDefinition = ({
  isValue = true,
  empty,
  children,
  type,
  onDragStartInlineResult,
  onDragEnd,
}: NonInteractiveCodeVariableProps) => {
  const editor = usePlateEditorRef();
  const [contentEditable, setContentEditable] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const Icon = useMemo(() => (type ? getTypeIcon(type) : Number), [type]);

  const element = useElement();

  const onEditorChange = useCallback(() => {
    if (!contentEditable) return;

    const inElement = someNode(editor, {
      match: {
        id: element.id,
      },
    });
    if (inElement) return;

    setContentEditable(false);
  }, [contentEditable, editor, element.id]);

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
      draggable={!contentEditable}
      onDragStart={
        !contentEditable
          ? (e) => {
              onDragStartInlineResult?.(e);
              setGrabbing(true);
            }
          : undefined
      }
      onDragEnd={
        !contentEditable
          ? (e) => {
              onDragEnd?.(e);
              setGrabbing(false);
            }
          : undefined
      }
      onClick={
        !contentEditable
          ? (event) => {
              setContentEditable(true);
              let target: Location | undefined = findEventRange(editor, event);
              if (!target) {
                const at = findNodePath(editor, element);
                if (!at) return;

                target = getStartPoint(editor, at);
                if (!target) return;
              }

              focusEditor(editor, target);
            }
          : undefined
      }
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
