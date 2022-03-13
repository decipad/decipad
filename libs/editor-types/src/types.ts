import { SPEditor } from '@udecode/plate';
<<<<<<< HEAD:libs/editor-types/src/types.ts
import { Editor as SlateEditor, Element as SlateElement } from 'slate';
=======
import {
  Editor as SlateEditor,
  Element as SlateElement,
  Text as SlateText,
} from 'slate';
>>>>>>> main:libs/editor-types/src/elements.ts
import { ReactEditor } from 'slate-react';
import {
  ElementKind,
  ELEMENT_BLOCKQUOTE,
  ELEMENT_CODE_BLOCK,
  ELEMENT_CODE_LINE,
  ELEMENT_FETCH,
  ELEMENT_H1,
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_INPUT,
  ELEMENT_LI,
  ELEMENT_LIC,
  ELEMENT_LINK,
  ELEMENT_OL,
  ELEMENT_PARAGRAPH,
  ELEMENT_PLOT,
<<<<<<< HEAD:libs/editor-types/src/types.ts
  ELEMENT_RANGE_INPUT,
  ELEMENT_TABLE_INPUT,
  ELEMENT_UL,
} from './kinds';
import { MarkKind } from './marks';
=======
  ELEMENT_TABLE_INPUT,
  ELEMENT_UL,
  MarkKind,
} from '.';
>>>>>>> main:libs/editor-types/src/elements.ts
import { TableData } from './tables';

// Defining specific elements

export interface BaseElement {
  type: ElementKind;
  children: Array<Descendant | PlainText | RichText>;
  id: string;
}

// Headings
export interface H1Element extends BaseElement {
  type: typeof ELEMENT_H1;
  children: PlainTextChildren;
}
export interface H2Element extends BaseElement {
  type: typeof ELEMENT_H2;
  children: PlainTextChildren;
}
export interface H3Element extends BaseElement {
  type: typeof ELEMENT_H3;
  children: PlainTextChildren;
}

// Text blocks
export interface ParagraphElement extends BaseElement {
  type: typeof ELEMENT_PARAGRAPH;
  children: InlineChildren;
}
export interface BlockquoteElement extends BaseElement {
  type: typeof ELEMENT_BLOCKQUOTE;
  children: InlineChildren;
}

// Code
export interface CodeLineElement extends BaseElement {
  type: typeof ELEMENT_CODE_LINE;
  children: PlainTextChildren;
}
export interface CodeBlockElement extends BaseElement {
  type: typeof ELEMENT_CODE_BLOCK;
  children: Array<CodeLineElement>;
}

// Lists
export interface UnorderedListElement extends BaseElement {
  type: typeof ELEMENT_UL;
  children: Array<ListItemElement>;
}
export interface OrderedListElement extends BaseElement {
  type: typeof ELEMENT_OL;
  children: Array<ListItemElement>;
}
export interface ListItemElement extends BaseElement {
  type: typeof ELEMENT_LI;
  children:
    | [ListItemContentElement]
    | [ListItemContentElement, UnorderedListElement | OrderedListElement];
}
export interface ListItemContentElement extends BaseElement {
  type: typeof ELEMENT_LIC;
  children: InlineChildren;
}

// Inline
export interface LinkElement extends BaseElement {
  type: typeof ELEMENT_LINK;
  children: Array<RichText>;
  url: string;
}

// Special elements
export interface TableElement extends BaseElement {
  type: typeof ELEMENT_TABLE_INPUT;
  children: [EmptyText];
  tableData: TableData;
}
export interface FetchElement extends BaseElement {
  type: typeof ELEMENT_FETCH;
  children: [EmptyText];
  'data-auth-url': string;
  'data-contenttype': string;
  'data-error': string;
  'data-external-data-source-id': string;
  'data-external-id': string;
  'data-href': string;
  'data-provider': string;
  'data-varname': string;
}
export interface PlotElement extends BaseElement {
  type: typeof ELEMENT_PLOT;
  sourceVarName: string;
  markType:
    | 'bar'
    | 'circle'
    | 'square'
    | 'tick'
    | 'line'
    | 'area'
    | 'point'
    | 'arc';
  xColumnName: string;
  yColumnName: string;
  sizeColumnName: string;
  colorColumnName: string;
  thetaColumnName: string;
  children: [EmptyText];
}

export interface InputElement extends BaseElement {
  type: typeof ELEMENT_INPUT;
  children: [EmptyText];
  value: string;
  variableName: string;
}

export interface InputElement extends BaseElement {
  type: typeof ELEMENT_INPUT;
  children: [EmptyText];
  value: string;
  variableName: string;
}

export interface RangeElement extends BaseElement {
  type: typeof ELEMENT_RANGE_INPUT;
  children: [EmptyText];
  max: string;
  min: string;
  value: string;
  variableName: string;
}

export type InteractiveElement =
  | FetchElement
  | InputElement
  | RangeElement
  | TableElement;

export interface PlotElement extends BaseElement {
  type: typeof ELEMENT_PLOT;
  sourceVarName: string;
  markType:
    | 'bar'
    | 'circle'
    | 'square'
    | 'tick'
    | 'line'
    | 'area'
    | 'point'
    | 'arc';
  xColumnName: string;
  yColumnName: string;
  sizeColumnName: string;
  colorColumnName: string;
  thetaColumnName: string;
  children: [EmptyText];
}

// Overall node types

type EmptyText = {
  text: '';
};
export type PlainText = EmptyText | { text: string };
export type RichText = PlainText & Partial<Record<MarkKind, true>>;
type Text = PlainText | RichText;

export type BlockElement =
  // Headings
  | H1Element
  | H2Element
  | H3Element
  // Text blocks
  | ParagraphElement
  | BlockquoteElement
  // Code
  | CodeBlockElement
  | CodeLineElement
  // Lists
  | UnorderedListElement
  | OrderedListElement
  | ListItemElement
  | ListItemContentElement
  // Special elements
<<<<<<< HEAD:libs/editor-types/src/types.ts
  | PlotElement
  | InteractiveElement;
type InlineElement = LinkElement;
export type Element = BlockElement | InlineElement;

export type Editor = Omit<SPEditor & ReactEditor, 'children'> &
  Pick<SlateEditor, 'onChange'> &
  Pick<SlateEditor, 'apply'> & {
    children: [
      H1Element,
      ...Array<
        | H1Element
        | H2Element
        | H3Element
        | TableElement
        | ParagraphElement
        | BlockquoteElement
        | CodeBlockElement
        | UnorderedListElement
        | OrderedListElement
        | FetchElement
      >
    ];
  };

type InlineDescendant = InlineElement | RichText;
export type Descendant = Element | RichText;
=======
  | FetchElement
  | TableElement
  | PlotElement
  | InputElement;
type InlineElement = LinkElement;
export type Element = BlockElement | InlineElement;

export type Editor = Omit<SlateEditor & SPEditor & ReactEditor, 'children'> & {
  children: [
    H1Element,
    ...Array<
      | H1Element
      | H2Element
      | H3Element
      | TableElement
      | PlotElement
      | ParagraphElement
      | BlockquoteElement
      | CodeBlockElement
      | UnorderedListElement
      | OrderedListElement
      | FetchElement
      | TableElement
      | InputElement
    >
  ];
};

type InlineDescendant = InlineElement | RichText;
export type Descendant = Element | Text;
>>>>>>> main:libs/editor-types/src/elements.ts

type InlineChildren = Array<InlineDescendant>;
type PlainTextChildren = [PlainText];

export type Node = Editor | Descendant;

<<<<<<< HEAD:libs/editor-types/src/types.ts
export function isElement(node: PlainText | Node): node is Element {
  return SlateElement.isElement(node);
}

export function isTextElement(
  node: Element | Node | RichText
): node is RichText {
  return (
    (node as Element).children == null &&
    (node as Element).type == null &&
    (node as PlainText).text != null
  );
=======
export function isElement(node: Node): node is Element {
  return SlateElement.isElement(node);
}

export function isText(node: Node): node is Text {
  return SlateText.isText(node);
>>>>>>> main:libs/editor-types/src/elements.ts
}
