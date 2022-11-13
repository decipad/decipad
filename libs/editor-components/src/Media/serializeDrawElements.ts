import { ConcurrentDrawElements, DrawElements } from '@decipad/editor-types';

export const serializeDrawElements = (
  elements: ConcurrentDrawElements
): DrawElements => elements.toJSON();
