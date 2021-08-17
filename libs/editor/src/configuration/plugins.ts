import {
  createAutoformatPlugin,
  createBlockquotePlugin,
  createBoldPlugin,
  createCodeBlockPlugin,
  createDndPlugin,
  createExitBreakPlugin,
  createHeadingPlugin,
  createHistoryPlugin,
  createItalicPlugin,
  createKbdPlugin,
  createNodeIdPlugin,
  createParagraphPlugin,
  createReactPlugin,
  createResetNodePlugin,
  createSoftBreakPlugin,
  createTrailingBlockPlugin,
  createUnderlinePlugin,
  ELEMENT_PARAGRAPH,
  MARK_BOLD,
  MARK_ITALIC,
  MARK_UNDERLINE,
  PlatePlugin,
  WithAutoformatOptions,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { createBubblePlugin } from '../plugins/Bubbles/createBubblePlugin';
import { createForcedLayoutPlugin } from '../plugins/ForcedLayout/createForcedLayoutPlugin';
import { getToggleMarkOnKeyDown } from '../utils/getToggleMarkOnKeyDown';
import { optionsAutoformat } from './autoFormatOptions';
import { exitBreakOptions } from './exitBreakOptions';
import { resetBlockTypeOptions } from './resetBlockTypeOptions';
import { softBreakOptions } from './softBreakOption';

const boldPlugin = (): PlatePlugin => ({
  ...createBoldPlugin(),
  onKeyDown: getToggleMarkOnKeyDown(MARK_BOLD),
});

const italicPlugin = (): PlatePlugin => ({
  ...createItalicPlugin(),
  onKeyDown: getToggleMarkOnKeyDown(MARK_ITALIC),
});

const underlinePlugin = (): PlatePlugin => ({
  ...createUnderlinePlugin(),
  onKeyDown: getToggleMarkOnKeyDown(MARK_UNDERLINE),
});

export const plugins = [
  createReactPlugin(),
  createHistoryPlugin(),

  createParagraphPlugin(),
  createBlockquotePlugin(),
  createHeadingPlugin({ levels: 3 }),
  createCodeBlockPlugin(),

  boldPlugin(),
  italicPlugin(),
  underlinePlugin(),

  createExitBreakPlugin(exitBreakOptions),
  createSoftBreakPlugin(softBreakOptions),
  createResetNodePlugin(resetBlockTypeOptions),
  createAutoformatPlugin(optionsAutoformat as WithAutoformatOptions),
  createBubblePlugin(),
  createDndPlugin(),

  createKbdPlugin(),
  createNodeIdPlugin({ idCreator: nanoid }),

  createForcedLayoutPlugin(),
  createTrailingBlockPlugin({ type: ELEMENT_PARAGRAPH }),
];
