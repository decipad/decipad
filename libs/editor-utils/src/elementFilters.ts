import { Filter } from '@decipad/editor-types';
import DeciNumber from '@decipad/number';
import { IntegrationBlock } from 'libs/editor-types/src/integrations';

export const elementFilters = (element: IntegrationBlock): Filter[] => {
  if (!element.filters) return [];

  return element.filters.map((filter): Filter => {
    if (typeof filter.value === 'string') {
      return {
        ...filter,
        value: filter.value,
      };
    } else if (typeof filter.value === 'object') {
      const value = new DeciNumber(filter.value);
      return {
        ...filter,
        value,
      };
    } else {
      throw new Error('Invalid filter value');
    }
  });
};
