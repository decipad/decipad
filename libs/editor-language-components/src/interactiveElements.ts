import { InteractiveLanguageElement } from './types';
import { Input } from './Input';

// Register new interactive elements here:

export const interactiveElements: Record<string, InteractiveLanguageElement> = {
  ELEMENT_INPUT: Input,
};
