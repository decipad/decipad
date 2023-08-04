import type {
  BlockContent,
  DefinitionContent,
  PhrasingContent,
  Root,
  RootContent,
} from 'mdast';
import remarkParse from 'remark-parse';
import unified from 'unified';
import { TopLevelValue } from '@decipad/editor-types';
import * as ET from '@decipad/editor-types';
import { nanoid } from '@udecode/plate';

export const phrasingContentToPlainTextChildren = (
  pca: PhrasingContent[],
  props = {}
): Array<ET.InlineDescendant | ET.PlainText> => {
  // console.log(JSON.stringify(pca, null, 2));
  return pca.flatMap<ET.InlineDescendant | ET.PlainText>((pc) => {
    switch (pc.type) {
      case 'text': {
        return { text: pc.value, ...props };
      }
      case 'strong': {
        const textArr = phrasingContentToPlainTextChildren(pc.children, {
          ...props,
          bold: true,
        });
        return textArr;
      }
      case 'emphasis': {
        const textArr = phrasingContentToPlainTextChildren(pc.children, {
          ...props,
          italic: true,
        });
        return textArr;
      }
      case 'link': {
        return {
          id: nanoid(),
          type: 'a',
          url: pc.url,
          children: phrasingContentToPlainTextChildren(pc.children),
        } as ET.LinkElement;
      }
      case 'image':
      case 'imageReference':
      case 'inlineCode':
      // May not need to implement these
      case 'linkReference':
      case 'footnoteReference':
      case 'html':
      case 'break':
      case 'delete': {
        return { text: '' } as ET.EmptyText;
      }
    }
  });
};

type Heading = ET.H1Element | ET.H2Element | ET.H3Element;
type HeadingType = Heading['type'];

const contentToListItemContentElement = (
  content: BlockContent | DefinitionContent
): ET.ListItemContentElement => {
  const topLevelChild = rootContentToValue(content);
  // TODO make this more general, should be able to handle at least ol and ul I think
  const children =
    topLevelChild && topLevelChild.type === 'p' ? topLevelChild.children : [];
  return {
    type: 'lic',
    children: children,
    id: nanoid(),
  };
};

export const rootContentToValue = (
  rc: RootContent
): TopLevelValue | undefined => {
  switch (rc.type) {
    case 'heading': {
      let type: HeadingType;
      switch (rc.depth) {
        case 1: {
          type = 'h1';
          break;
        }
        case 2: {
          type = 'h2';
          break;
        }
        default: {
          type = 'h3';
          break;
        }
      }
      return {
        type,
        children: phrasingContentToPlainTextChildren(rc.children),
        id: nanoid(),
      } as Heading;
    }

    case 'paragraph': {
      return {
        id: nanoid(),
        type: 'p',
        children: phrasingContentToPlainTextChildren(rc.children),
      } as ET.ParagraphElement;
    }

    case 'list': {
      return {
        id: nanoid(),
        type: rc.ordered ? 'ol' : 'ul',
        children: rc.children.map((li): ET.ListItemElement => {
          return {
            id: nanoid(),
            type: 'li',
            children: [contentToListItemContentElement(li.children[0])],
          };
        }),
      } as ET.ListElement;
    }
    default: {
      return undefined;
    }
  }
};

export const markdownToValues = (markdown: string): TopLevelValue[] => {
  // ChatGPT will often return • as a bullet point instead of *, but remark can't parse this.
  const normalisedMarkdownString = markdown.replace(/(^\s*)•\s/gm, '* ');
  const root = unified()
    .use(remarkParse)
    .parse(normalisedMarkdownString) as Root;

  return root.children
    .map(rootContentToValue)
    .filter((x): x is TopLevelValue => x !== undefined);
};
