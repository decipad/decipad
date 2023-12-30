import { Result, SerializedType } from '@decipad/remote-computer';
import { Column, DataGroup } from '../types';
import { all } from '@decipad/generator-utils';

const concatenate = (a: Column[], b: Column[]): Column[] => {
  return b.map((col, i) => ({
    ...col,
    value: (a[i]?.value ?? []).concat(col.value),
  }));
};

export const groupsToColumns = async (
  groups: DataGroup[]
): Promise<Column[]> => {
  // console.log('groupsToColumns', stringify(groups, null, '\t'));
  let type: SerializedType | undefined;
  let values: Result.OneResult[] = [];
  let columnName: string | undefined;
  let childrenColumns: Column[] = [];
  for (const group of groups) {
    if (group.id === 'total') {
      continue;
    }
    if (group.elementType === 'group') {
      // type
      if (!type && group.type) {
        type = group.type;
      }

      // value
      const value: Result.OneResult =
        (group.value as Result.OneResult) ?? Result.Unknown;
      console.log('value', value);
      if (Array.isArray(value)) {
        values = values.concat(value);
      } else {
        values.push(value);
      }

      // name
      if (!columnName && group.column) {
        columnName = group.column.name;
      }
    } else {
      // group.elementType === 'smartrow'
      const { name, type: columnType, value } = group.column;
      if (!columnName) {
        columnName = name;
      }
      if (!type && columnType) {
        type = columnType;
      }
      if (value) {
        values = values.concat(
          // eslint-disable-next-line no-await-in-loop
          (await all(value.values())) as Result.OneResult[]
        );
      }
    }

    // recurse next columns
    if (group.children.length) {
      childrenColumns = concatenate(
        childrenColumns,
        // eslint-disable-next-line no-await-in-loop
        await groupsToColumns(group.children)
      );
    }

    // extend current column to match length of next column

    const nextColumn = childrenColumns[0];
    if (nextColumn && values.length) {
      while (nextColumn.value.length > values.length) {
        values.push(values[values.length - 1]);
      }
    }
  }
  return [
    {
      type: type ?? { kind: 'pending' },
      value: values,
      name: columnName ?? 'unknown',
    },
    ...childrenColumns,
  ];
};
