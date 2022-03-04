import { CSSObject } from '@emotion/react';
import { h1, h2, p16Regular, TypographyStyles } from '../primitives';

interface VerticalAlignmentData extends CSSObject {
  typography?: TypographyStyles;
}

export const paragraph: VerticalAlignmentData = {
  paddingBottom: '6px',
  paddingTop: '6px',
  typography: p16Regular,
};
export const blockquote: VerticalAlignmentData = {
  paddingBottom: '8px',
  paddingTop: '8px',
  typography: p16Regular,
};
export const heading1: VerticalAlignmentData = {
  paddingBottom: '16px',
  paddingTop: '18px',
  typography: h1,
};
export const heading2: VerticalAlignmentData = {
  paddingBottom: '16px',
  paddingTop: '18px',
  typography: h2,
};
export const list: VerticalAlignmentData = {
  paddingBottom: '6px',
  paddingTop: '6px',
  typography: p16Regular,
};
export const codeBlock: VerticalAlignmentData = {
  paddingBottom: '16px',
  paddingTop: '16px',
};
export const editorTable: VerticalAlignmentData = {
  paddingBottom: '14px',
  paddingTop: '12px',
  typography: h2,
};
export const plot: VerticalAlignmentData = {
  paddingTop: '16px',
};

export const interactive: VerticalAlignmentData = {
  display: 'grid',
  justifyContent: 'center',
  paddingBottom: '34px',
  paddingTop: '34px',
  typography: h2, // TODO: remove?
};

export const columns: VerticalAlignmentData = {
  paddingBottom: '16px',
  paddingTop: '16px',
  typography: p16Regular,
};
