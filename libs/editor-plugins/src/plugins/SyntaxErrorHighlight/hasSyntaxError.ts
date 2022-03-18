import { TText } from '@udecode/plate';
import { ComponentProps } from 'react';
import { CodeErrorHighlight } from '@decipad/editor-components';

export interface SyntaxErrorAnnotation {
  isSyntaxError: true;
  variant: ComponentProps<typeof CodeErrorHighlight>['variant'];
}
export const hasSyntaxError = (
  leaf: TText
): leaf is TText & SyntaxErrorAnnotation => leaf.isSyntaxError === true;
