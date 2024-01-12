import { Package } from './Package';
import { Stream } from './Stream';

export type Goal = (f: Package) => Stream<Package>;
