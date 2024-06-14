import { ELEMENT_DATA_VIEW, ELEMENT_PLOT } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { dequal } from '@decipad/utils';
import { setNodes } from '@udecode/plate-common';
import { cloneDeep, merge, omit } from 'lodash';
import { createNormalizerPluginFactory } from '../../pluginFactories';

export function migrateDataviewSpecToJun24(old: Partial<any>): any {
  const newSpec: any = {
    schema: 'jun-2024',
  };

  return newSpec;
}

export const createMigrateDataviewPlugin = createNormalizerPluginFactory({
  name: 'CREATE_MIGRATE_PLOT_PLUGIN',
  elementType: ELEMENT_PLOT,
  plugin:
    (editor) =>
    ([node, path]) => {
      // function to migrate from original plot to `jun-2024` version
      if (node.type !== ELEMENT_DATA_VIEW) {
        return false;
      }
      assertElementType(node, ELEMENT_DATA_VIEW);

      if (node.schema === 'jun-2024') return false;

      const newPlotNode = migrateDataviewSpecToJun24(node as any);

      const clonedNode = cloneDeep(node);
      const clonedNewPlotNode = cloneDeep(newPlotNode);

      const migratedNode = merge(
        omit(clonedNode, 'children'),
        omit(clonedNewPlotNode, 'children')
      ) as any;

      if (dequal(migratedNode, node)) {
        return false;
      }

      return () =>
        setNodes(editor, { ...omit(migratedNode, 'children') }, { at: path });
    },
});
