import { captureException } from '@sentry/browser';
import { createOverrideApplyPluginFactory } from '../../pluginFactories';

export const createEditorApplyErrorReporterPlugin =
  createOverrideApplyPluginFactory({
    name: 'USE_EDITOR_APPLY_ERROR_REPORTER',
    plugin: (editor, apply) => (op) => {
      const { children } = editor;
      // console.log('editor.apply', op);
      try {
        apply.call(editor, op);
      } catch (err) {
        captureException(err, {
          extra: {
            'editor.children': children,
            'editor.apply.op': op,
          },
        });
        // console.error(err);
        throw err;
      }
    },
  });
