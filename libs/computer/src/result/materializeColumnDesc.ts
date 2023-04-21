import { all } from '@decipad/generator-utils';
import { ColumnDesc } from '../computer';
import { MaterializedColumnDesc } from '../computer/Computer';

export const materializeColumnDesc = async (
  columnDesc: ColumnDesc
): Promise<MaterializedColumnDesc> => {
  const materializedValue = await all(columnDesc.result.value());
  return {
    ...columnDesc,
    result: {
      type: {
        ...columnDesc.result.type,
        kind: 'materialized-column',
      },
      value: materializedValue,
    },
  };
};
