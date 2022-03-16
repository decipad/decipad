import {
  createSentryBreadcrumbsPlugin,
  createNormalizeEditorPlugin,
  createNormalizeVoidPlugin,
  createNormalizeRichTextBlockPlugin,
  createNormalizePlainTextBlockPlugin,
  createNormalizeCodeBlockPlugin,
  createNormalizeListPlugin,
  createNormalizeLinkPlugin,
  createNormalizeElementIdPlugin,
  createNormalizeTextPlugin,
  createSoftBreakPlugin,
  createMarksPlugins,
  createAutoFormatCodeBlockPlugin,
  createAutoPairsPlugin,
} from '@decipad/editor-plugins';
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
  createPlugins,
  createReactPlugin,
  createResetNodePlugin,
  createTrailingBlockPlugin,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { components } from './components';
import { autoformatRules } from './autoformat';
import { exitBreakOptions } from './exitBreakOptions';
import { resetBlockTypeOptions } from './resetBlockTypeOptions';

export const plugins = createPlugins(
  [
    // fundamentals
    createReactPlugin(),
    createHistoryPlugin(),

    // Sentry plugin
    createSentryBreadcrumbsPlugin(),

    // basic blocks
    createParagraphPlugin(),
    createBlockquotePlugin(),
    createHeadingPlugin({ options: { levels: 3 } }),
    createListPlugin(),
    createCodeBlockPlugin(),

    // structure enforcement
    createNormalizeEditorPlugin(),

    createNormalizeVoidPlugin(),

    createNormalizeRichTextBlockPlugin(),
    createNormalizePlainTextBlockPlugin(),
    createNormalizeCodeBlockPlugin(),
    createNormalizeListPlugin(),

    createNormalizeLinkPlugin(),

    createNodeIdPlugin({ options: { idCreator: nanoid } }),
    createNormalizeElementIdPlugin(),
    createNormalizeTextPlugin(),

    createTrailingBlockPlugin({ type: ELEMENT_PARAGRAPH }),

    // block manipulation
    createExitBreakPlugin({ options: exitBreakOptions }),
    createSoftBreakPlugin(),
    createResetNodePlugin({ options: resetBlockTypeOptions }),
    createDndPlugin(),

    // creating elements
    ...createMarksPlugins(),
    createAutoformatPlugin({ options: { rules: autoformatRules } }),
    createAutoFormatCodeBlockPlugin(),

    // code editing
    createAutoPairsPlugin(),
  ],
  {
    components,
  }
);
