import { createContext, Dispatch, SetStateAction } from 'react';

export type Filter = {
  filterName: string;
  column: string;
  value: string;
};

export const FiltersContext = createContext<{
  filters: Filter[];
  setFilters: Dispatch<SetStateAction<Filter[]>>;
}>({ filters: [], setFilters: () => {} });
