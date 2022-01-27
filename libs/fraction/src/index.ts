import Fraction from 'fraction.js/bigfraction';

// needed because JSON.stringify(BigInt) does not work
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON =
  function toJSON() {
    return this.toString();
  };

export default Fraction;

export interface FractionLike {
  n: bigint | number;
  d: bigint | number;
  s: bigint | number;
}
