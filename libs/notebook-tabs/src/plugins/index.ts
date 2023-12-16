import { createTitleNormalizer } from './titleNormalizer';
import { createStructureNormalizer } from './structureNormalizer';
import { createInlineNumberPlugin } from './inlineNumber';
import { createSmartRefPlugin } from './smartRef';
import { createTabNormalizer } from './createTabNormalizer';
import { createInlineLinks } from './inlineLinks';
import { PlatePlugin } from '@udecode/plate-common';

export const getMirrorEditorNormalizers = (): PlatePlugin[] => [
  createInlineNumberPlugin(),
  createInlineLinks(),
  createSmartRefPlugin(),
  createTabNormalizer(),
  createTitleNormalizer(),
  createStructureNormalizer(),
];
