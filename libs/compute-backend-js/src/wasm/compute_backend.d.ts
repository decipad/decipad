/* tslint:disable */
/* eslint-disable */
/**
*/
export function console_hook(): void;
/**
*/
export function greet(): void;
/**
* @param {string} csv
* @param {boolean} is_first_header_row
* @returns {SerializedResult}
*/
export function parse_csv(csv: string, is_first_header_row: boolean): SerializedResult;
/**
* @param {object} deci_result
* @returns {SerializedResult}
*/
export function tree(deci_result: object): SerializedResult;
/**
* Handler for `console.log` invocations.
*
* If a test is currently running it takes the `args` array and stringifies
* it and appends it to the current output of the test. Otherwise it passes
* the arguments to the original `console.log` function, psased as
* `original`.
* @param {Array<any>} args
*/
export function __wbgtest_console_log(args: Array<any>): void;
/**
* Handler for `console.debug` invocations. See above.
* @param {Array<any>} args
*/
export function __wbgtest_console_debug(args: Array<any>): void;
/**
* Handler for `console.info` invocations. See above.
* @param {Array<any>} args
*/
export function __wbgtest_console_info(args: Array<any>): void;
/**
* Handler for `console.warn` invocations. See above.
* @param {Array<any>} args
*/
export function __wbgtest_console_warn(args: Array<any>): void;
/**
* Handler for `console.error` invocations. See above.
* @param {Array<any>} args
*/
export function __wbgtest_console_error(args: Array<any>): void;
/**
* @returns {Uint8Array | undefined}
*/
export function __wbgtest_cov_dump(): Uint8Array | undefined;
/**
*/
export enum Kind {
  Number = 0,
  String = 1,
  Boolean = 2,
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
export enum DeciType {
  Number = 0,
  String = 1,
  Boolean = 2,
  Column = 3,
  Table = 4,
}
/**
*/
export class ColumnRef {
  free(): void;
/**
*/
  column_type: Kind;
/**
*/
  id: string;
/**
*/
  name: string;
}
/**
*/
export class ComputeBackend {
  free(): void;
/**
* @param {string} csv
* @param {boolean} is_first_header_row
* @returns {SerializedResult}
*/
  read_csv_in(csv: string, is_first_header_row: boolean): SerializedResult;
/**
* @param {string} id
* @param {Float64Array} value
*/
  insert_number_column_float(id: string, value: Float64Array): void;
/**
* @param {string} id
* @param {BigInt64Array} nums
* @param {BigInt64Array} dens
*/
  insert_number_column_frac(id: string, nums: BigInt64Array, dens: BigInt64Array): void;
/**
*/
  constructor();
/**
* @param {string} id
* @param {bigint} start
* @param {bigint} end
* @returns {SerializedResult | undefined}
*/
  get_slice(id: string, start: bigint, end: bigint): SerializedResult | undefined;
/**
* @param {string} id
* @param {bigint} start
* @param {bigint} end
* @returns {(string)[] | undefined}
*/
  get_slice_string(id: string, start: bigint, end: bigint): (string)[] | undefined;
/**
* Returns the sum of internal column values,
* and returns a regular JSNumber (f64).
*
* @throws Rust Result are exceptions in JS.
* @param {string} id
* @returns {SerializedResult}
*/
  sum(id: string): SerializedResult;
/**
* @param {string} id
* @returns {SerializedResult}
*/
  min(id: string): SerializedResult;
/**
* @param {string} id
* @returns {SerializedResult}
*/
  max(id: string): SerializedResult;
/**
* @param {string} id
* @returns {SerializedResult}
*/
  average(id: string): SerializedResult;
/**
* @param {string} id
* @returns {SerializedResult}
*/
  median(id: string): SerializedResult;
/**
* @param {object} result
* @returns {SerializedResult}
*/
  sum_result_fraction_column(result: object): SerializedResult;
/**
* @param {object} result
* @param {object} mask
* @returns {SerializedResult}
*/
  sumif_result_fraction_column(result: object, mask: object): SerializedResult;
/**
* @param {object} result
* @returns {SerializedResult}
*/
  min_result_fraction_column(result: object): SerializedResult;
/**
* @param {object} result
* @returns {SerializedResult}
*/
  max_result_fraction_column(result: object): SerializedResult;
/**
* @param {object} result
* @returns {SerializedResult}
*/
  mean_result_fraction_column(result: object): SerializedResult;
/**
* @param {object} result
* @returns {SerializedResult}
*/
  median_result_fraction_column(result: object): SerializedResult;
/**
* @param {object} result
* @returns {boolean}
*/
  test_deserialization(result: object): boolean;
/**
* @param {string} id
* @param {bigint} n
* @param {bigint} d
* @returns {SerializedResult}
*/
  gt_mask(id: string, n: bigint, d: bigint): SerializedResult;
/**
* @param {string} id
* @param {bigint} n
* @param {bigint} d
* @returns {SerializedResult}
*/
  ge_mask(id: string, n: bigint, d: bigint): SerializedResult;
/**
* @param {string} id
* @param {bigint} n
* @param {bigint} d
* @returns {SerializedResult}
*/
  lt_mask(id: string, n: bigint, d: bigint): SerializedResult;
/**
* @param {string} id
* @param {bigint} n
* @param {bigint} d
* @returns {SerializedResult}
*/
  le_mask(id: string, n: bigint, d: bigint): SerializedResult;
/**
* @param {string} id
* @param {bigint} n
* @param {bigint} d
* @returns {SerializedResult}
*/
  eq_mask(id: string, n: bigint, d: bigint): SerializedResult;
/**
* @param {Uint8Array} data
* @param {boolean} is_first_header_row
* @returns {TableRef}
*/
  import_external_data_from_u8_arr(data: Uint8Array, is_first_header_row: boolean): TableRef;
}
/**
*/
export class SerializedResult {
  free(): void;
/**
* @param {BigUint64Array} type_array
* @param {Uint8Array} data
*/
  constructor(type_array: BigUint64Array, data: Uint8Array);
/**
*/
  readonly data: Uint8Array;
/**
*/
  readonly type: BigUint64Array;
}
/**
*/
export class TableRef {
  free(): void;
/**
*/
  columns: (ColumnRef)[];
/**
*/
  row_count: number;
}
/**
* Runtime test harness support instantiated in JS.
*
* The node.js entry script instantiates a `Context` here which is used to
* drive test execution.
*/
export class WasmBindgenTestContext {
  free(): void;
/**
* Creates a new context ready to run tests.
*
* A `Context` is the main structure through which test execution is
* coordinated, and this will collect output and results for all executed
* tests.
*/
  constructor();
/**
* Inform this context about runtime arguments passed to the test
* harness.
* @param {any[]} args
*/
  args(args: any[]): void;
/**
* Executes a list of tests, returning a promise representing their
* eventual completion.
*
* This is the main entry point for executing tests. All the tests passed
* in are the JS `Function` object that was plucked off the
* `WebAssembly.Instance` exports list.
*
* The promise returned resolves to either `true` if all tests passed or
* `false` if at least one test failed.
* @param {any[]} tests
* @returns {Promise<any>}
*/
  run(tests: any[]): Promise<any>;
}
