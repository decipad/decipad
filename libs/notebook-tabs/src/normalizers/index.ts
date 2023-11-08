import { once } from '@decipad/utils';
import { titleNormalizer } from './titleNormalizer';

export const getRootEditorNormalizers = once(() => [titleNormalizer]);
