import { ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { TDescendant } from '@udecode/plate';
import { NodeEntry } from 'slate';
import { CodeErrorHighlight } from '@decipad/editor-components';
import { createInteractiveComponentPluginFactory } from '../../pluginFactories';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';
import { hasSyntaxError } from './hasSyntaxError';

export const createSyntaxErrorHighlightPlugin =
  createInteractiveComponentPluginFactory({
    name: 'SYNTAX_ERROR_HIGHLIGHT',
    type: ELEMENT_CODE_LINE,
    leaf: true,
    decorate:
      ({ results }) =>
      ([node, path]: NodeEntry<TDescendant>) => {
        if (node.type !== ELEMENT_CODE_LINE) {
          return [];
        }

        const lineResult = results.blockResults[node.id];

        return getSyntaxErrorRanges(path, lineResult);
      },
    component: () => (props) =>
      hasSyntaxError(props.leaf) ? (
        <CodeErrorHighlight {...props} variant={props.leaf.variant} />
      ) : (
        <>{props.children}</>
      ),
  });
