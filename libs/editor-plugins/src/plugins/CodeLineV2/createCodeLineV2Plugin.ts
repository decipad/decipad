import { Computer } from '@decipad/computer';
import { createEventInterceptorPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_CODE_LINE_V2_VARNAME,
  MyPlatePlugin,
} from '@decipad/editor-types';
import { decorateCode } from '@decipad/editor-utils';
import {
  CodeLineV2Code,
  CodeLineV2,
  CodeLineV2Varname,
} from '@decipad/editor-components';
import { onKeyDownCodeLine } from '../CodeLine/onKeyDownCodeLine';
import { withCodeLine } from '../CodeLine/withCodeLine';
import {
  createNormalizeCodeLineCodePlugin,
  createNormalizeCodeLineV2Plugin,
  createNormalizeCodeLineVarnamePlugin,
} from './normalization';
import { createSelectionContainmentPlugin } from './selectionContainmentPlugin';

const createCodeLineVarnamePlugin = (_computer: Computer) => ({
  key: ELEMENT_CODE_LINE_V2_VARNAME,
  isElement: true,
  component: CodeLineV2Varname,
});
const createCodeLineCodeTextPlugin = (computer: Computer) => ({
  key: ELEMENT_CODE_LINE_V2_CODE,
  isElement: true,
  component: CodeLineV2Code,
  decorate: decorateCode(ELEMENT_CODE_LINE_V2_CODE),
  handlers: {
    onKeyDown: onKeyDownCodeLine(computer),
  },
});
const createCodeLineRootPlugin = (_computer: Computer) => ({
  key: ELEMENT_CODE_LINE_V2,
  isElement: true,
  component: CodeLineV2,
  withOverrides: withCodeLine(ELEMENT_CODE_LINE_V2_CODE),
});

export const createCodeLineV2Plugin = (computer: Computer): MyPlatePlugin => ({
  key: 'CODE_LINE_V2_ROOT',
  plugins: [
    createCodeLineCodeTextPlugin(computer),
    createCodeLineVarnamePlugin(computer),
    createCodeLineRootPlugin(computer),
    createNormalizeCodeLineV2Plugin(),
    createNormalizeCodeLineCodePlugin(computer),
    createNormalizeCodeLineVarnamePlugin(),
    createSelectionContainmentPlugin(ELEMENT_CODE_LINE_V2_CODE),
    createSelectionContainmentPlugin(ELEMENT_CODE_LINE_V2_VARNAME),
    createEventInterceptorPluginFactory({
      name: 'INTERCEPT_CODE_LINE_V2',
      elementTypes: [ELEMENT_CODE_LINE_V2],
      interceptor: () => {
        return true;
      },
    })(),
  ],
});
