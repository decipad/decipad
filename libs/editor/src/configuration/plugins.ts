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
import { ELEMENT_PARAGRAPH } from '../elements';
import { createAutoFormatCodeBlockPlugin } from '../plugins/AutoFormatCodeBlockPlugin/autoFormatCodeBlockPlugin';
import { createAutoPairsPlugin } from '../plugins/AutoPairs/createAutoPairsPlugin';
import { createCodeVariableHighlightingPlugin } from '../plugins/CodeVariableHighlighting/createCodeVariableHighlightingPlugin';
import { createInteractiveTablePlugin } from '../plugins/InteractiveTable/createInteractiveTablePlugin';
import { createLinkPlugin } from '../plugins/Link/createLinkPlugin';
import { createMarksPlugins } from '../plugins/Marks/createMarksPlugins';
import { createNormalizeCodeBlockPlugin } from '../plugins/NormalizeCodeBlock/createNormalizeCodeBlockPlugin';
import { createNormalizeEditorPlugin } from '../plugins/NormalizeEditor/createNormalizeEditorPlugin';
import { createNormalizeElementIdPlugin } from '../plugins/NormalizeElementId/createNormalizeElementIdPlugin';
import { createNormalizeLinkPlugin } from '../plugins/NormalizeLinkPlugin/createNormalizeLinkPlugin';
import { createNormalizeListPlugin } from '../plugins/NormalizeListPlugin/createNormalizeListPlugin';
import { createNormalizePlainTextBlockPlugin } from '../plugins/NormalizePlainTextBlock/createNormalizePlainTextBlockPlugin';
import { createNormalizeRichTextBlockPlugin } from '../plugins/NormalizeRichTextBlock/createNormalizeRichTextBlockPlugin';
import { createNormalizeTextPlugin } from '../plugins/NormalizeText/createNormalizeTextPlugin';
import { createNormalizeVoidPlugin } from '../plugins/NormalizeVoidPlugin/createNormalizeVoidPlugin';
import { createSentryBreadcrumbsPlugin } from '../plugins/SentryBreadcrumbsPlugin/createSentryBreadcrumbsPlugin';
import { createSoftBreakPlugin } from '../plugins/SoftBreakPlugin/createSoftBreakPlugin';
import { autoformatRules } from './autoformat';
import { exitBreakOptions } from './exitBreakOptions';
import { resetBlockTypeOptions } from './resetBlockTypeOptions';

export const plugins = [
  // fundamentals
  createReactPlugin(),
  createHistoryPlugin(),

  // Sentry plugin
  createSentryBreadcrumbsPlugin(),

  // basic blocks
  createParagraphPlugin(),
  createBlockquotePlugin(),
  createHeadingPlugin({ levels: 3 }),
  createListPlugin(),

  // custom blocks
  createInteractiveTablePlugin(),
  createCodeBlockPlugin(),

  // structure enforcement
  createNormalizeEditorPlugin(),

  createNormalizeVoidPlugin(),

  createNormalizeRichTextBlockPlugin(),
  createNormalizePlainTextBlockPlugin(),
  createNormalizeCodeBlockPlugin(),
  createNormalizeListPlugin(),

  createNormalizeLinkPlugin(),

  createNodeIdPlugin({ idCreator: nanoid }),
  createNormalizeElementIdPlugin(),
  createNormalizeTextPlugin(),

  createTrailingBlockPlugin({ type: ELEMENT_PARAGRAPH }),

  // block manipulation
  createExitBreakPlugin(exitBreakOptions),
  createSoftBreakPlugin(),
  createResetNodePlugin(resetBlockTypeOptions),
  createDndPlugin(),

  // creating elements
  ...createMarksPlugins(),
  createAutoformatPlugin(autoformatRules),
  createLinkPlugin(),

  // code editing
  createCodeVariableHighlightingPlugin(),
  createAutoPairsPlugin(),

  createAutoFormatCodeBlockPlugin(),
];
