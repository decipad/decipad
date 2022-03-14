import { addBreadcrumb } from '@sentry/react';
import { PlatePlugin } from '@udecode/plate';

export const createSentryBreadcrumbsPlugin = (): PlatePlugin => ({
  key: 'SENTRY_BREADCRUMBS_PLUGIN',
  withOverrides: (editor) => {
    const { apply } = editor;

    // eslint-disable-next-line no-param-reassign
    editor.apply = (operation) => {
      addBreadcrumb({
        message: 'Slate operation',
        data: { operation },
        timestamp: Date.now(),
      });

      return apply(operation);
    };

    return editor;
  },
});
