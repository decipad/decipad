import { createMyPluginFactory } from '@decipad/editor-types';
import { DECORATE_CODE_VARIABLE } from '../../constants';
import { CodeVariable } from './CodeVariable';

export const createCodeVariableHighlightPlugin = createMyPluginFactory({
  key: DECORATE_CODE_VARIABLE,
  isLeaf: true,
  // isElement: true,

  component: CodeVariable,
});

export const createCodeVariableAVGPlugin = createMyPluginFactory({
  key: 'avg',
  isLeaf: true,
  // isElement: true,

  component: ({ children }) => <span data-token-type="avg">{children}</span>,
});
