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


interface H1Element extends BaseElement {
  id: string;
  type: 'h1';
  children: PlainTextChildren;
};

interface ParagraphElement extends BaseElement {
  id: string;
  type: 'p;
  children: InlineChildren;
};

interface StructuredVarnameElement extends BaseElement {
  type: typeof 'structured_varname';
  children: [PlainText];
}

type SmartRefDecoration = 'cell';

interface SmartRefElement extends BaseElement {
  type: typeof 'smart-ref';
  lastSeenVariableName?: string;
  blockId: string;
  columnId: string | null;
  decoration?: SmartRefDecoration;
  children: [PlainText];
}

interface CodeLineV2Element extends BaseElement {
  type: typeof 'code_line_v2';
  showResult?: boolean;
  children: [StructuredVarnameElement, CodeLineV2ElementCode];
}

type Document = {
  children: [
    H1Element,
    ...Array<ParagraphElement>
  ];
};
`;
