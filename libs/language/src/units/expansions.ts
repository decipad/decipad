import type { BaseQuantity } from './known-units';

export interface ExpandTo {
  baseQuantity: BaseQuantity;
  exp: number;
}

type BaseQuantityExpansion = {
  expandedUnits: ExpandTo[];
};
type Expansions = Record<BaseQuantity, BaseQuantityExpansion>;

export const expansions: Partial<Expansions> = {
  pressure: {
    expandedUnits: [
      { baseQuantity: 'force', exp: 1 },
      { baseQuantity: 'area', exp: -1 },
    ],
  },
  area: {
    expandedUnits: [{ baseQuantity: 'length', exp: 2 }],
  },
};
