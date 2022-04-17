import { isElement } from '@decipad/editor-types';
import { captureException } from '@sentry/browser';
import { getNode } from '@udecode/plate';
import { Operation } from 'slate';
import { createOverrideApplyPluginFactory } from '../../pluginFactories';

const maxHistorySize = 50;

export const createEditorApplyErrorReporterPlugin =
  createOverrideApplyPluginFactory({
    name: 'USE_EDITOR_APPLY_ERROR_REPORTER',
    plugin: (editor, apply) => {
      const history: Array<Operation> = [];

      const pushOp = (op: Operation) => {
        history.push(op);
        if (history.length > maxHistorySize) {
          // remove oldest op from history
          history.shift();
        }
      };

      return (op: Operation) => {
        pushOp(op);
        if (op.type === 'remove_node') {
          const node = getNode(editor, op.path);
          if (!node) {
            return;
          }
          if (isElement(node) && isElement(op.node)) {
            if (node.id !== op.node.id || node.type !== op.node.type) {
              return;
            }
          }
        }

        try {
          apply.call(editor, op);
        } catch (err) {
          captureException(err, {
            extra: {
              'editor.history': history,
              'editor.children': editor.children,
              'editor.apply.op': op,
            },
          });
          throw err;
        }
      };
    },
  });
