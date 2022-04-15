import { CSSObject } from '@emotion/react';
import { highlight, setCssVar, cssVar } from '../primitives';

export const lineHeight = '36px';

export const highlightStyles: CSSObject = {
  ...highlight,
  ...setCssVar('currentTextColor', cssVar('strongTextColor')),
  //
  // should be `weakSun`, pending on PR-1128
  //
  backgroundColor: cssVar('successColor'),
  fontWeight: 500,
  fontSize: '13px',
};
