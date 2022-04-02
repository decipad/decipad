import { CSSObject } from '@emotion/react';
import { code, setCssVar, brand500, brand800 } from '../primitives';

export const lineHeight = '28px';

export const variableStyles: CSSObject = {
  ...code,
  ...setCssVar('currentTextColor', brand800.rgb),
  backgroundColor: brand500.rgb,
  fontWeight: 500,
  fontSize: '13px',
};
