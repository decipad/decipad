import { col, r, setStatement } from '../utils';
import { runTests } from './run-tests';

runTests({
  'can create sets': {
    source: 'set SetName = [1, 2, 3]',
    sourceMap: false,
    ast: [setStatement('SetName', col(1, 2, 3))],
  },

  'can create sets from non-col': {
    source: 'set SetName = Reference',
    sourceMap: false,
    ast: [setStatement('SetName', r('Reference'))],
  },
});
