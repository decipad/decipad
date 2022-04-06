import { h1, h2, p14Medium, p16Regular, TypographyStyles } from '../primitives';

interface VerticalAlignmentData {
  paddingTop: string;
  typography?: TypographyStyles;
}

export const paragraph: VerticalAlignmentData = {
  paddingTop: '20px',
  typography: p16Regular,
};
export const blockquote: VerticalAlignmentData = {
  paddingTop: '40px',
  typography: p16Regular,
};
export const callout: VerticalAlignmentData = {
  paddingTop: '40px',
  typography: p14Medium,
};
export const heading1: VerticalAlignmentData = {
  paddingTop: '40px',
  typography: h1,
};
export const heading2: VerticalAlignmentData = {
  paddingTop: '40px',
  typography: h2,
};
export const list: VerticalAlignmentData = {
  paddingTop: '20px',
  typography: p16Regular,
};
export const codeBlock: VerticalAlignmentData = {
  paddingTop: '16px',
};
export const codeLine: VerticalAlignmentData = {
  paddingTop: '16px',
};
export const editorTable: VerticalAlignmentData = {
  paddingTop: '40px',
  typography: h2,
};
export const plot: VerticalAlignmentData = {
  paddingTop: '40px',
};
export const interactive: VerticalAlignmentData = {
  paddingTop: '40px',
};
