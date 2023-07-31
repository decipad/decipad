import type { Image, Root } from 'mdast';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import visit from 'unist-util-visit';
import {
  InlineChildren,
  InlineDescendant,
  MyValue,
  TopLevelValue,
} from '@decipad/editor-types';

export const markupToValues = async (markdown: string) => {
  const root = unified().use(remarkParse).parse(markdown) as Root;
  console.log(root);
  return await '';
};
