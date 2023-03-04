import stringify from 'json-stringify-safe';
import { createOverrideApplyPluginFactory } from '../../pluginFactories';

const logsColor = `
  color: green;
`;

export const createOperationsBlackboxPlugin = createOverrideApplyPluginFactory({
  name: 'OPERATIONS_BLACKBOX_PLUGIN',
  plugin: (editor, apply) => {
    if (process.env.NODE_ENV === 'test') {
      return apply;
    }
    // eslint-disable-next-line no-console
    console.debug('%cInitial Document:', logsColor, editor.children);

    // eslint-disable-next-line no-param-reassign
    return (operation) => {
      try {
        const { type } = operation;

        // eslint-disable-next-line no-console
        console.debug(`%c${type}`, logsColor, stringify(operation));
      } catch (err) {
        console.error(err);
      }

      return apply(operation);
    };
  },
});
