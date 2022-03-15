import { plugins as deciPlatePlugins } from '@decipad/editor-config';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import {
  createAutoformatPlugin,
  createBlockquotePlugin,
  createCodeBlockPlugin,
  createDndPlugin,
  createExitBreakPlugin,
  createHeadingPlugin,
  createHistoryPlugin,
  createListPlugin,
  createNodeIdPlugin,
  createParagraphPlugin,
  createReactPlugin,
  createResetNodePlugin,
  createTrailingBlockPlugin,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { createCodeVariableHighlightingPlugin } from '../plugins/CodeVariableHighlighting/createCodeVariableHighlightingPlugin';
import { autoformatRules } from './autoformat';
import { exitBreakOptions } from './exitBreakOptions';
import { resetBlockTypeOptions } from './resetBlockTypeOptions';

export const plugins = [
  // fundamentals
  createReactPlugin(),
  createHistoryPlugin(),

  // Sentry plugin
  deciPlatePlugins.createSentryBreadcrumbsPlugin(),

  // basic blocks
  createParagraphPlugin(),
  createBlockquotePlugin(),
  createHeadingPlugin({ options: { levels: 3 } }),
  createListPlugin(),
  createCodeBlockPlugin(),

  // structure enforcement
  deciPlatePlugins.createNormalizeEditorPlugin(),

  deciPlatePlugins.createNormalizeVoidPlugin(),

  deciPlatePlugins.createNormalizeRichTextBlockPlugin(),
  deciPlatePlugins.createNormalizePlainTextBlockPlugin(),
  deciPlatePlugins.createNormalizeCodeBlockPlugin(),
  deciPlatePlugins.createNormalizeListPlugin(),

  deciPlatePlugins.createNormalizeLinkPlugin(),

  createNodeIdPlugin({ options: { idCreator: nanoid } }),
  deciPlatePlugins.createNormalizeElementIdPlugin(),
  deciPlatePlugins.createNormalizeTextPlugin(),

  createTrailingBlockPlugin({ type: ELEMENT_PARAGRAPH }),

  // block manipulation
  createExitBreakPlugin({ options: exitBreakOptions }),
  deciPlatePlugins.createSoftBreakPlugin(),
  createResetNodePlugin({ options: resetBlockTypeOptions }),
  createDndPlugin(),

  // creating elements
  ...deciPlatePlugins.createMarksPlugins(),
  createAutoformatPlugin({ options: { rules: autoformatRules } }),
  deciPlatePlugins.createLinkPlugin(),
  deciPlatePlugins.createAutoFormatCodeBlockPlugin(),

  // code editing
  createCodeVariableHighlightingPlugin(),
  deciPlatePlugins.createAutoPairsPlugin(),
];
