import { CSSObject } from '@emotion/react';
import { highlight, setCssVar, cssVar } from '../primitives';

export const lineHeight = '36px';

export const highlightStyles: CSSObject = {
  ...highlight,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  backgroundColor: cssVar('textHighlightColor'),
  fontWeight: 500,
  fontSize: '13px',
};
