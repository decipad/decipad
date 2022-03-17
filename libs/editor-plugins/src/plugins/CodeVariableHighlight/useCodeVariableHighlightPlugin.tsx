import { getText, PlatePlugin, TDescendant } from '@udecode/plate';
import { NodeEntry, Range } from 'slate';
import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { CodeVariable } from '../../plate-components';
import { getVariableRanges } from './getVariableRanges';

const IS_CODE_VARIABLE = 'IS_CODE_VARIABLE';

export const useCodeVariableHighlightPlugin = (): PlatePlugin => {
  const computer = useComputer();

  return {
    key: ELEMENT_CODE_LINE,
    type: ELEMENT_CODE_LINE,
    isElement: true,
    isLeaf: true,
    decorate:
      (editor) =>
      ([node, path]: NodeEntry<TDescendant>) => {
        if (node.type !== ELEMENT_CODE_LINE) {
          return [];
        }

        const names = computer
          .getNamesDefinedBefore([node.id, 0], false)
          .map((n) => n.name);
        const decoration = getVariableRanges(
          getText(editor, path),
          path,
          new Set(names || [])
        ).map((range: Range) => ({
          ...range,
          [IS_CODE_VARIABLE]: true,
        }));
        return decoration;
      },
    component: (props) => {
      return props.leaf[IS_CODE_VARIABLE] ? (
        <CodeVariable {...props} />
      ) : (
        props.children
      );
    },
  };
};
