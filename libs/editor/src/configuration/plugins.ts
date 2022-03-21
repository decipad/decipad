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
  createLinkPlugin,
  createInteractiveTablePlugin,
  createCodeBlockPlugin,
  createCodeLinePlugin,
} from '@decipad/editor-plugins';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import {
  createAutoformatPlugin,
  createBlockquotePlugin,
  createDndPlugin,
  createExitBreakPlugin,
  createHeadingPlugin,
  createListPlugin,
  createNodeIdPlugin,
  createParagraphPlugin,
  createPlugins,
  createResetNodePlugin,
  createTrailingBlockPlugin,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { components } from './components';
import { autoformatRules } from './autoformat';
import { exitBreakOptions } from './exitBreakOptions';
import { resetBlockTypeOptions } from './resetBlockTypeOptions';
import { createInputPlugin } from '../plugins';

export const plugins = createPlugins(
  [
    // Sentry plugin
    createSentryBreadcrumbsPlugin(),

    // basic blocks
    createParagraphPlugin(),
    createBlockquotePlugin(),
    createHeadingPlugin({ options: { levels: 3 } }),
    createListPlugin(),

    // structure enforcement
    createNodeIdPlugin({ options: { idCreator: nanoid } }),
    createNormalizeEditorPlugin(),
    createNormalizeVoidPlugin(),
    createNormalizeRichTextBlockPlugin(),
    createNormalizePlainTextBlockPlugin(),
    createNormalizeCodeBlockPlugin(),
    createNormalizeListPlugin(),
    createNormalizeLinkPlugin(),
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
    createLinkPlugin(),
    createAutoformatPlugin({ options: { rules: autoformatRules } }),
    createAutoFormatCodeBlockPlugin(),
    createCodeBlockPlugin(),
    createCodeLinePlugin(),

    // code editing
    createAutoPairsPlugin(),

    // inputs
    createInputPlugin(),
    createInteractiveTablePlugin(),
  ],
  {
    components,
  }
);
