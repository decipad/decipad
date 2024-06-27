import type { Assertion, AsymmetricMatchersContaining } from 'vitest';
import { type TestingLibraryMatchers } from 'vitest-dom/matchers';
import { matchersStandalone } from '@testing-library/jest-dom/types/matchers-standalone';
import * as Vitest from './node_modules/vitest';

declare module 'vitest/expect' {
  interface Assertion<A, B> extends TestingLibraryMatchers<A, B> {}
  interface AsymmetricMatchersContaining<A, B>
    extends TestingLibraryMatchers<A, B> {}
}
declare module 'vitest' {
  interface Assertion extends TestingLibraryMatchers, matchersStandalone {}
  interface AsymmetricMatchersContaining
    extends VAsymmetricMatchersContaining,
      matchersStandalone {}
  export const expect: typeof Vitest.expect;
  export const vi: typeof Vitest.vi;
  export const it: typeof Vitest.it;
  export const describe: typeof Vitest.describe;
  export const beforeAll: typeof Vitest.beforeAll;
  export const afterAll: typeof Vitest.afterAll;
  export const beforeEach: typeof Vitest.beforeEach;
  export const afterEach: typeof Vitest.afterEach;
}
