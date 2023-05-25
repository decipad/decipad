import { CSSObject } from '@emotion/react';
import { smallScreenQuery } from '../primitives';

export const styles: CSSObject = {
  maxWidth: '262px',
  minWidth: '175px',
  width: '100%',
  [smallScreenQuery]: {
    minWidth: '100%',
    width: '100%',
  },
};
