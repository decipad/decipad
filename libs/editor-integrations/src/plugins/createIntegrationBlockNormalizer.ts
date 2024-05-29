import { type NormalizerReturnValue } from '@decipad/editor-plugins';
import type {
  IntegrationTypes,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { ELEMENT_INTEGRATION } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { setNodes } from '@udecode/plate-common';

// Weird import because Jest will complain
import { createNormalizerPlugin } from '../../../editor-plugins/src/pluginFactories';
import type { DeepPartial } from 'utility-types';
import { omit } from 'lodash';

export const createNormalizeIntegrationBlock = createNormalizerPlugin({
  name: 'NORMALIZE_INTEGRATION_BLOCK_PLUGIN',
  elementType: ELEMENT_INTEGRATION,
  plugin:
    (editor: MyEditor) =>
    (entry: MyNodeEntry): NormalizerReturnValue => {
      const [element, path] = entry;
      assertElementType(element, ELEMENT_INTEGRATION);

      // Type mapping were introduced after integrations were created
      // so we need to make sure a valid type mapping exists.
      if (!element.typeMappings) {
        return () =>
          setNodes(
            editor,
            {
              typeMappings: [],
            } satisfies Partial<IntegrationTypes.IntegrationBlock>,
            {
              at: path,
            }
          );
      }

      if ('latestResult' in element.integrationType) {
        return () =>
          setNodes(
            editor,
            {
              latestResult: (element.integrationType as any).latestResult,
              integrationType: omit(element.integrationType, [
                'latestResult',
              ]) as any,
            } satisfies Partial<IntegrationTypes.IntegrationBlock>,
            { at: path }
          );
      }

      if ('timeOfLastRun' in element.integrationType) {
        return () =>
          setNodes(
            editor,
            {
              timeOfLastRun: (element.integrationType as any).timeOfLastRun,
              integrationType: omit(element.integrationType, [
                'timeOfLastRun',
              ]) as any,
            } satisfies Partial<IntegrationTypes.IntegrationBlock>,
            { at: path }
          );
      }

      if (
        element.integrationType.type === 'notion' &&
        'notionUrl' in element.integrationType &&
        typeof element.integrationType.notionUrl === 'string'
      ) {
        // Migrate from `notionUrl` to `url`

        const { notionUrl } = element.integrationType;

        return () =>
          setNodes(
            editor,
            {
              integrationType: {
                ...omit(element.integrationType, ['notionUrl']),
                type: 'notion',
                url: notionUrl,
              },
            } satisfies DeepPartial<IntegrationTypes.IntegrationBlock>,
            { at: path }
          );
      }

      return false;
    },
});
