import type { SerializedType } from './SerializedType';

export const hydrateType = (type: SerializedType): SerializedType => {
  switch (type.kind) {
    case 'column':
    case 'materialized-column':
      return {
        ...type,
        cellType: hydrateType(type.cellType),
      };
    case 'table':
    case 'materialized-table':
      return {
        ...type,
        columnTypes: type.columnTypes.map(hydrateType),
      };
    case 'tree':
      return {
        ...type,
        columnTypes: type.columnTypes.map(hydrateType),
      };
    case 'row':
      return {
        ...type,
        rowCellTypes: type.rowCellTypes.map(hydrateType),
      };
    case 'range':
      return {
        ...type,
        rangeOf: hydrateType(type.rangeOf),
      };
    default:
      return type;
  }
};
