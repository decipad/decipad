import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createPluginFactory, TDescendant } from '@udecode/plate';
import { NodeEntry } from 'slate';
import { CodeErrorHighlight } from '@decipad/editor-components';
import { ResultsContextItem } from '@decipad/react-contexts';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';
import { hasSyntaxError } from './hasSyntaxError';

export const createSyntaxErrorHighlightPlugin = (
  results: ResultsContextItem
): ReturnType<typeof createPluginFactory> =>
  createPluginFactory({
    key: 'SYNTAX_ERROR_HIGHLIGHT',
    type: ELEMENT_CODE_LINE,
    isLeaf: true,
    decorate:
      () =>
      ([node, path]: NodeEntry<TDescendant>) => {
        if (node.type !== ELEMENT_CODE_LINE) {
          return [];
        }

        const lineResult = results.blockResults[node.id];

        return getSyntaxErrorRanges(path, lineResult);
      },
    component: (props) =>
      hasSyntaxError(props.leaf) ? (
        <CodeErrorHighlight {...props} variant={props.leaf.variant} />
      ) : (
        <>{props.children}</>
      ),
  });
