import { createTitleNormalizer } from './titleNormalizer';
import { createStructureNormalizer } from './structureNormalizer';
import { createInlineNumberPlugin } from './inlineNumber';
import { createSmartRefPlugin } from './smartRef';

export const getMirrorEditorNormalizers = () => [
  createInlineNumberPlugin(),
  createSmartRefPlugin(),
  createTitleNormalizer(),
  createStructureNormalizer(),
];
