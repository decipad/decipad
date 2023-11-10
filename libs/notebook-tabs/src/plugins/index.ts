import { createTitleNormalizer } from './titleNormalizer';
import { createStructureNormalizer } from './structureNormalizer';
import { createInlineNumberPlugin } from './inlineNumber';
import { createSmartRefPlugin } from './smartRef';
import { createTabNormalizer } from './createTabNormalizer';

export const getMirrorEditorNormalizers = () => [
  createInlineNumberPlugin(),
  createSmartRefPlugin(),
  createTabNormalizer(),
  createTitleNormalizer(),
  createStructureNormalizer(),
];
