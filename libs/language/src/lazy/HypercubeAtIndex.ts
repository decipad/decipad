import { HypercubeLike } from '.';
import { implementColumnLike } from './implementColumnLike';
import { MinimalHypercube } from './types';

export const HypercubeAtIndex = implementColumnLike(
  class HypercubeAtIndex implements MinimalHypercube {
    index: number;
    innerHC: HypercubeLike;

    constructor(innerHC: HypercubeLike, index: number) {
      this.innerHC = innerHC;
      this.index = index;
    }

    get dimensions() {
      return this.innerHC.dimensions.slice(1);
    }

    lowLevelGet(...indices: number[]) {
      return this.innerHC.lowLevelGet(this.index, ...indices);
    }
  }
);
