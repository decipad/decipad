import { FC, ReactNode, Ref } from 'react';
import { blockAlignment } from '../../../styles';
import { ElementAttributes } from '@decipad/editor-types';
import {
  DRAGGABLE_BLOCK_DIV,
  editableEditorBlock,
  readOnlyEditorBlock,
} from './block-styling';

export type EditorBlockProps = {
  blockKind: keyof typeof blockAlignment;
  children: ReactNode;
  isHidden?: boolean;
  fullWidth?: boolean;
  fullHeight?: boolean;
  elementId?: string;

  isReadOnly: boolean;

  'data-testId'?: string;

  layoutDirection?: 'rows' | 'columns';
  contentEditable?: boolean;
  slateAttributes?: ElementAttributes;

  blockRef?: Ref<HTMLDivElement>;
  previewHtmlRef?: Ref<HTMLDivElement>;

  // Refactored from UI Draggable Block

  AddNewLine: ReactNode;
  DragHandle: ReactNode;
  ContextualActions: ReactNode;
};

export const EditorBlock: FC<EditorBlockProps> = ({
  blockKind,
  children,
  isHidden,
  fullWidth,
  fullHeight,
  elementId,
  'data-testId': dataTestId,
  layoutDirection,
  contentEditable,
  slateAttributes,
  isReadOnly,

  blockRef,
  previewHtmlRef,

  AddNewLine,
  DragHandle,
  ContextualActions,
}) => {
  const additionalHtmlProps: { [key: string]: any } = slateAttributes ?? {};
  if (dataTestId != null) {
    additionalHtmlProps['data-testid'] = dataTestId;
  }

  if (contentEditable != null) {
    additionalHtmlProps.contentEditable = contentEditable;
  }

  if (elementId != null) {
    additionalHtmlProps['data-element-id'] = elementId;
  }

  if (isReadOnly && isHidden) {
    return null;
  }

  if (!isReadOnly) {
    return (
      <div
        {...additionalHtmlProps}
        data-readonly={isReadOnly}
        data-hidden={isHidden}
        data-fullwidth={fullWidth}
        data-fullheight={fullHeight}
        data-type={blockKind}
        data-layout={layoutDirection}
        css={editableEditorBlock}
        ref={blockRef ?? slateAttributes?.ref}
      >
        {AddNewLine}
        {DragHandle}
        <div
          ref={previewHtmlRef}
          className={DRAGGABLE_BLOCK_DIV}
          data-draggable-inside
        >
          {children}
        </div>
        {ContextualActions}
      </div>
    );
  } else {
    return (
      <div
        {...additionalHtmlProps}
        data-readonly={isReadOnly}
        data-hidden={isHidden}
        data-fullwidth={fullWidth}
        data-fullheight={fullHeight}
        data-type={blockKind}
        data-layout={layoutDirection}
        css={readOnlyEditorBlock}
        ref={blockRef ?? slateAttributes?.ref}
      >
        <div
          ref={previewHtmlRef}
          className={DRAGGABLE_BLOCK_DIV}
          data-draggable-inside
        >
          {children}
        </div>
      </div>
    );
  }
};
