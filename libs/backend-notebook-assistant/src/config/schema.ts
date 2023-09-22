export const schema = `
type InlineDescendant = InlineElement;

type InlineChildren = Array<InlineDescendant>;

type PlainTextChildren = [PlainText];

type EmptyText = {
  text: '';
};

type PlainText = EmptyText | { text: string };
type RichText = PlainText & Partial<Record<MarkKind, true>>;
type Text = PlainText | RichText;

type ElementKind = 'h1' | 'p' | 'code_line_v2' | 'structured_varname' | 'smart-ref' | 'code_line_v2_code'

interface BaseElement {
  type: ElementKind;
  id: string;
};

// Title H1

interface H1Element extends BaseElement {
  type: 'h1';
  children: PlainTextChildren;
};

// Paragraph

interface ParagraphElement extends BaseElement {
  id: string;
  type: 'p;
  children: InlineChildren;
};


// Code line element types

interface StructuredVarnameElement extends BaseElement {
  type: 'structured_varname';
  children: [PlainText];
}

type SmartRefDecoration = 'cell';

interface SmartRefElement extends BaseElement {
  type: 'smart-ref';
  lastSeenVariableName?: string;
  blockId: string;
  columnId: string | null;
  decoration?: SmartRefDecoration;
  children: [PlainText];
}

interface CodeLineV2ElementCode extends BaseElement {
  type: 'code_line_v2_code';
  children: Array<PlainText | SmartRefElement>; // the code of a code line
}

interface CodeLineV2Element extends BaseElement {
  type: 'code_line_v2';
  showResult?: boolean;
  children: [StructuredVarnameElement, CodeLineV2ElementCode];
}

// Slider

type ElementVariants = 'slider';

export interface VariableBaseElement<
  V extends ElementVariants,
  T extends BlockElement[]
> extends BaseElement {
  type: 'def';
  variant: V;
  children: [CaptionElement, ...T];
  coerceToType?: SerializedType;
}

export type VariableSliderElement = VariableBaseElement<
  'slider',
  [ExpressionElement, SliderElement]
>;

// The entire document

type Document = {
  children: [
    H1Element,
    ...Array<ParagraphElement>
  ];
};
`;
