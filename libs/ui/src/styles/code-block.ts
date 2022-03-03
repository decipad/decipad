import { CSSObject } from '@emotion/react';
import {
  code,
  teal600,
  teal50,
  setCssVar,
  grey500,
  grey50,
  brand500,
  brand100,
  red500,
  red100,
  orange500,
  orange100,
  purple500,
  purple100,
  teal500,
  blue500,
  blue100,
} from '../primitives';

export const lineHeight = '34px';

export const variableStyles: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', teal600.rgb),
  backgroundColor: teal50.rgb,
};

export const variableStylesGrey: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', grey500.rgb),
  backgroundColor: grey50.rgb,
};

export const variableStylesBrand: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', brand500.rgb),
  backgroundColor: brand100.rgb,
};

export const variableStylesRed: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', red500.rgb),
  backgroundColor: red100.rgb,
};

export const variableStylesOrange: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', orange500.rgb),
  backgroundColor: orange100.rgb,
};

export const variableStylesPurple: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', purple500.rgb),
  backgroundColor: purple100.rgb,
};

export const variableStylesTeal: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', teal500.rgb),
  backgroundColor: teal50.rgb,
};

export const variableStylesBlue: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', blue500.rgb),
  backgroundColor: blue100.rgb,
};
