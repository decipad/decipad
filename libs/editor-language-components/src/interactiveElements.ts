import { ELEMENT_INPUT, ELEMENT_TABLE_INPUT } from '@decipad/editor-types';
import { InteractiveLanguageElement } from './types';
import { Input } from './Input';
import { Table } from './Table';

// Register new interactive elements here:

export const interactiveElements: Record<string, InteractiveLanguageElement> = {
  [ELEMENT_INPUT]: Input,
  [ELEMENT_TABLE_INPUT]: Table,
};
