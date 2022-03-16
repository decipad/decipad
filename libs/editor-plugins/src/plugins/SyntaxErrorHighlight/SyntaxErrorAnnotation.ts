import { ComponentProps } from 'react';
import type { CodeErrorHighlight } from '../../plate-components';

export interface SyntaxErrorAnnotation {
  isSyntaxError: true;
  variant: ComponentProps<typeof CodeErrorHighlight>['variant'];
}
