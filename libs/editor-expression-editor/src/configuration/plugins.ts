import {
  createNormalizeCodeLinePlugin,
  createCodeLinePlugin,
} from '../plugins';

export const plugins = [
  createCodeLinePlugin(),
  createNormalizeCodeLinePlugin(),
];
