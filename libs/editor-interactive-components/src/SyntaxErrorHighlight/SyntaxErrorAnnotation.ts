import { ComponentProps } from 'react';
import type { CodeErrorHighlight } from './CodeErrorHighlight';

export interface SyntaxErrorAnnotation {
  isSyntaxError: true;
  variant: ComponentProps<typeof CodeErrorHighlight>['variant'];
}
