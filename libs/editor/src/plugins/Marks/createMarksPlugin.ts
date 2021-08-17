import {
  createBoldPlugin,
  createItalicPlugin,
  createUnderlinePlugin,
  MARK_BOLD,
  MARK_ITALIC,
  MARK_UNDERLINE,
  PlatePlugin,
} from '@udecode/plate';
import { getToggleMarkOnKeyDown } from '../../utils/getToggleMarkOnKeyDown';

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

export const createMarksPlugin = (): PlatePlugin[] => [
  boldPlugin(),
  italicPlugin(),
  underlinePlugin(),
];
