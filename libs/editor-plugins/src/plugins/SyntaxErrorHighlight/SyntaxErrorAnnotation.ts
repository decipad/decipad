import { ComponentProps } from 'react';
import type { CodeErrorHighlight } from '@decipad/editor-components';

export interface SyntaxErrorAnnotation {
  isSyntaxError: true;
  variant: ComponentProps<typeof CodeErrorHighlight>['variant'];
}
