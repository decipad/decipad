/* tslint:disable */
/* eslint-disable */
/**
 */
export function greet(): void;
/**
 * @param {string} csv
 * @param {boolean} is_first_header_row
 * @returns {object}
 */
export function parse_csv(csv: string, is_first_header_row: boolean): object;
/**
 * @param {BigInt64Array} nums
 * @param {BigInt64Array} dens
 * @returns {BigInt64Array}
 */
export function range_from_js(
  nums: BigInt64Array,
  dens: BigInt64Array
): BigInt64Array;
/**
 * @param {BigInt64Array} nums
 * @param {BigInt64Array} dens
 * @returns {BigInt64Array}
 */
export function mean_from_js(
  nums: BigInt64Array,
  dens: BigInt64Array
): BigInt64Array;
/**
 * @param {BigInt64Array} nums
 * @param {BigInt64Array} dens
 * @returns {BigInt64Array}
 */
export function max_from_js(
  nums: BigInt64Array,
  dens: BigInt64Array
): BigInt64Array;
/**
 * @param {BigInt64Array} nums
 * @param {BigInt64Array} dens
 * @returns {BigInt64Array}
 */
export function min_from_js(
  nums: BigInt64Array,
  dens: BigInt64Array
): BigInt64Array;
/**
 * @param {Float64Array} value
 * @returns {number}
 */
export function sum_from_js(value: Float64Array): number;
/**
 * @param {BigInt64Array} numerators
 * @param {BigInt64Array} denominators
 * @returns {BigInt64Array}
 */
export function sum_from_js_frac(
  numerators: BigInt64Array,
  denominators: BigInt64Array
): BigInt64Array;
/**
 */
export enum ComputeErrors {
  IncorrectType = 0,
  UnknownId = 1,
  InferError = 2,
}
/**
 */
export enum DeciType {
  Number = 0,
  String = 1,
  Boolean = 2,
  Column = 3,
  Table = 4,
}
/**
 */
export enum ComputeErrors {
  IncorrectType = 0,
  UnknownId = 1,
  InferError = 2,
}
/**
 */
export class ComputeBackend {
  free(): void;
  /**
   */
  constructor();
  /**
   * @param {string} id
   * @param {Float64Array} value
   */
  insert_number_column(id: string, value: Float64Array): void;
  /**
   * @param {string} id
   * @param {bigint} start
   * @param {bigint} end
   * @returns {Float64Array | undefined}
   */
  get_slice(id: string, start: bigint, end: bigint): Float64Array | undefined;
  /**
   * @param {string} id
   * @param {bigint} start
   * @param {bigint} end
   * @returns {(string)[] | undefined}
   */
  get_slice_string(
    id: string,
    start: bigint,
    end: bigint
  ): string[] | undefined;
  /**
   *
   *     * Returns the sum of internal column values,
   *     * and returns a regular JSNumber (f64).
   *     *
   *     * @throws Rust Result are exceptions in JS.
   *
   * @param {string} id
   * @returns {BigInt64Array}
   */
  sum(id: string): BigInt64Array;
  /**
   * @param {string} id
   * @returns {BigInt64Array}
   */
  min(id: string): BigInt64Array;
  /**
   * @param {string} id
   * @returns {BigInt64Array}
   */
  max(id: string): BigInt64Array;
  /**
   * @param {string} id
   * @returns {BigInt64Array}
   */
  mean(id: string): BigInt64Array;
  /**
   * @param {string} id
   * @returns {BigInt64Array}
   */
  range(id: string): BigInt64Array;
  /**
   * @param {string} id
   * @param {bigint} n
   * @param {bigint} d
   * @returns {object}
   */
  gt_mask(id: string, n: bigint, d: bigint): object;
  /**
   * @param {string} id
   * @param {bigint} n
   * @param {bigint} d
   * @returns {object}
   */
  ge_mask(id: string, n: bigint, d: bigint): object;
  /**
   * @param {string} id
   * @param {bigint} n
   * @param {bigint} d
   * @returns {object}
   */
  lt_mask(id: string, n: bigint, d: bigint): object;
  /**
   * @param {string} id
   * @param {bigint} n
   * @param {bigint} d
   * @returns {object}
   */
  le_mask(id: string, n: bigint, d: bigint): object;
  /**
   * @param {string} id
   * @param {bigint} n
   * @param {bigint} d
   * @returns {object}
   */
  eq_mask(id: string, n: bigint, d: bigint): object;
}
