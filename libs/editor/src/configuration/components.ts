<<<<<<< HEAD
import { types } from '@decipad/editor-config';
import { ElementKind, kinds, marks } from '@decipad/editor-types';
import { ImportDataElement } from '@decipad/ui';
=======
>>>>>>> main
import {
  Blockquote,
  Bold,
  Code,
  CodeBlock,
  CodeLine,
  Heading1,
  Heading2,
  Input,
  Italic,
  Link,
  ListItem,
  OrderedList,
  RangeInput,
  SlashCommandsParagraph,
  Strikethrough,
  Table,
  Title,
  Underline,
  UnorderedList,
} from '../plate-components';

const {
  ELEMENT_BLOCKQUOTE,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_FETCH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_INPUT,
  ELEMENT_LI,
  ELEMENT_LINK,
  ELEMENT_OL,
  ELEMENT_PARAGRAPH,
<<<<<<< HEAD
  ELEMENT_RANGE_INPUT,
  ELEMENT_TABLE_INPUT,
  ELEMENT_UL,
} = kinds;

const {
=======
  ELEMENT_PLOT,
  ELEMENT_TABLE_INPUT,
  ELEMENT_UL,
  MarkKind,
>>>>>>> main
  MARK_BOLD,
  MARK_CODE,
  MARK_ITALIC,
  MARK_STRIKETHROUGH,
  MARK_UNDERLINE,
<<<<<<< HEAD
} = marks;
=======
} from '@decipad/editor-types';
import { ImportDataElement } from '@decipad/ui';
import {
  Blockquote,
  Bold,
  Code,
  CodeBlock,
  CodeLine,
  Heading1,
  Heading2,
  Input,
  Italic,
  Link,
  ListItem,
  OrderedList,
  Plot,
  SlashCommandsParagraph,
  Strikethrough,
  Table,
  Title,
  Underline,
  UnorderedList,
} from '../components';
import { PlateComponent } from '../types';
>>>>>>> main

export type PlateComponents = Partial<
  Record<ElementKind | marks.MarkKind, types.PlateComponent>
>;

export const components: PlateComponents = {
  // Headings
  [ELEMENT_H1]: Title,
  [ELEMENT_H2]: Heading1,
  [ELEMENT_H3]: Heading2,
  // Text blocks
  [ELEMENT_PARAGRAPH]: SlashCommandsParagraph,
  [ELEMENT_BLOCKQUOTE]: Blockquote,

  // Code
  [ELEMENT_CODE_BLOCK]: CodeBlock,
  [ELEMENT_CODE_LINE]: CodeLine,

  // Lists
  [ELEMENT_UL]: UnorderedList,
  [ELEMENT_OL]: OrderedList,
  [ELEMENT_LI]: ListItem,

  // Inline
  [ELEMENT_LINK]: Link,

  // Special elements
  [ELEMENT_FETCH]: ImportDataElement as types.PlateComponent, // TODO kill/rewrite with editor/UI separation
  [ELEMENT_TABLE_INPUT]: Table,
<<<<<<< HEAD
  [ELEMENT_INPUT]: Input,
  [ELEMENT_RANGE_INPUT]: RangeInput,
=======
  [ELEMENT_PLOT]: Plot,
  [ELEMENT_INPUT]: Input,
>>>>>>> main

  // Marks
  [MARK_BOLD]: Bold,
  [MARK_UNDERLINE]: Underline,
  [MARK_STRIKETHROUGH]: Strikethrough,
  [MARK_ITALIC]: Italic,
  [MARK_CODE]: Code,
};
