import type { Package } from './LogicPackage';
import type { Stream } from './Stream';

export type Goal = (f: Package) => Stream<Package>;
