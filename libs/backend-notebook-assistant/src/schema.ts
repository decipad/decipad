export const schema = `
type InlineDescendant = InlineElement | RichText;

type InlineChildren = Array<InlineDescendant>;

type PlainTextChildren = [PlainText];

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

type Document = {
  children: [
    H1Element,
    ...Array<ParagraphElement>
  ];
};
`;
