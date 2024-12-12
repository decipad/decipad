import { css } from '@emotion/react';
import { cssVar } from '../primitives';
import { scrollbars } from '.';
import { tableWrapperTransformStyles } from '../modules';

const editorBlockOffset = 30;
const fullWidthPadding = 60;

// editorBlockOffset contributes additional padding on the right
const fullWidthPaddingLeft = fullWidthPadding;
const fullWidthPaddingRight = fullWidthPadding - editorBlockOffset;

export const fullWidthStyles = css(
  scrollbars.deciInsideNotebookOverflowXStyles,
  tableWrapperTransformStyles,
  {
    minWidth: `calc(
    ${cssVar('editorWidth')} -
    ${fullWidthPaddingLeft + fullWidthPaddingRight}px
  )`,
    paddingRight: '16px',
  }
);

