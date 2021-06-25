import { block, assign, l, r, c } from '../utils';

export const program = [
  block(assign('A', l(1)), assign('Unused', l(123))),
  block(assign('B', l(2)), c('+', r('A'), l(1)), c('+', r('A'), r('B'))),
];

export const deeperProgram = [
  ...program,
  block(assign('C', r('B')), assign('D', r('C'))),
];

export const programContainingError = [
  block(
    assign('A', l(1)),
    assign('Error', c('+', r('A'), l('hi i was supposed to be a number'))),
    c('+', r('A'), l(1))
  ),
];
