import { CSSObject } from '@emotion/react';
import {
  code,
  setCssVar,
  brand500,
  brand800,
  grey300,
  grey700,
} from '../primitives';

export const lineHeight = '36px';

export const variableStyles: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', brand800.rgb),
  backgroundColor: brand500.rgb,
  fontWeight: 500,
  fontSize: '13px',
};

export const codeLineVariableStyles: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', grey700.rgb),
  backgroundColor: grey300.rgb,
  fontWeight: 500,
  fontSize: '13px',
};
