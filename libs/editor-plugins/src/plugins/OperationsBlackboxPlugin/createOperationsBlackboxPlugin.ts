import { createOverrideApplyPluginFactory } from '../../pluginFactories';

const logsColor = `
  color: green;
`;

export const createOperationsBlackboxPlugin = createOverrideApplyPluginFactory({
  name: 'OPERATIONS_BLACKBOX_PLUGIN',
  plugin: (editor, apply) => {
    // eslint-disable-next-line no-console
    console.debug('%cInitial Document:', logsColor, editor.children);

    // eslint-disable-next-line no-param-reassign
    return (operation) => {
      const { type } = operation;

      // eslint-disable-next-line no-console
      console.debug(`%c${type}`, logsColor, operation, editor.children);

      return apply(operation);
    };
  },
});
