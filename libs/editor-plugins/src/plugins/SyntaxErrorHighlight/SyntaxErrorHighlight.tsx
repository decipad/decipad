import { createPluginFactory } from '@udecode/plate';
import { CodeErrorHighlight } from '@decipad/editor-components';
import { hasSyntaxError } from './hasSyntaxError';

export const createSyntaxErrorHighlightPlugin = (): ReturnType<
  typeof createPluginFactory
> =>
  createPluginFactory({
    key: 'SYNTAX_ERROR_HIGHLIGHT',
    isLeaf: true,
    // decorate:
    //   () =>
    //   ([node, path]: NodeEntry<TDescendant>) => {
    //     if (node.type !== ELEMENT_CODE_LINE) {
    //       return [];
    //     }

    //     const lineResult = computer.getResult(node.id, 0);
    //     if (!lineResult) {
    //       return [];
    //     }
    //     return getSyntaxErrorRanges(path, lineResult);
    //   },
    component: (props) =>
      hasSyntaxError(props.leaf) ? (
        <CodeErrorHighlight {...props} variant={props.leaf.variant} />
      ) : (
        <>{props.children}</>
      ),
  });
