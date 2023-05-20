import { Type } from './Type';

export const sortTypeBySortOrder = (a: Type, b: Type): number =>
  (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
