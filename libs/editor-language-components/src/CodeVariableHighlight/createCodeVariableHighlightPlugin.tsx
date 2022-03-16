import {
  createPluginFactory,
  Decorate,
  getText,
  TDescendant,
} from '@udecode/plate';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { NodeEntry } from 'slate';
import { CodeVariable } from './CodeVariableHighlighting';
import { getVariableRanges } from './getVariableRanges';

const IS_CODE_VARIABLE = 'IS_CODE_VARIABLE';

const decorate: Decorate =
  (editor) =>
  ([node, path]: NodeEntry<TDescendant>) => {
    if (node.type !== ELEMENT_CODE_LINE) {
      return [];
    }

    return getVariableRanges(getText(editor, path), path).map((range) => ({
      ...range,
      [IS_CODE_VARIABLE]: true,
    }));
  };

export const createCodeVariableHighlightPlugin = createPluginFactory({
  key: 'CODE_VARIABLE_HIGHLIGHT_PLUGIN',
  type: ELEMENT_CODE_LINE,
  isInline: true,
  decorate,
  component: (props) => {
    return props.leaf[IS_CODE_VARIABLE] ? (
      <CodeVariable {...props} />
    ) : (
      props.children
    );
  },
});
