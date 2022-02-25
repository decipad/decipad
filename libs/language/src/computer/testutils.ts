import Fraction from '@decipad/fraction';
import {
  block,
  assign,
  l,
  r,
  c,
  setStatement,
  col,
  matrixRef,
  matrixAssign,
} from '../utils';
import { AST } from '..';
import {
  ComputePanic,
  ComputeResponse,
  InBlockResult,
  IdentifiedBlock,
  Program,
  UnparsedBlock,
} from './types';
import { wrappedParse } from './parse';

export const testBlocks = (
  ...blocks: (AST.Block | AST.Statement)[]
): AST.Block[] => {
  return blocks.map((item, index) => {
    if (item.type !== 'block') {
      item = block(item);
    }
    item.id = `block-${index}`;
    return item;
  });
};

export const program = testBlocks(
  block(assign('A', l(1)), assign('Unused', l(123))),
  block(assign('B', l(2)), c('+', r('A'), l(1)), c('+', r('A'), r('B')))
);

export const deeperProgram = testBlocks(
  ...program,
  block(assign('C', r('B')), assign('D', r('C')))
);

export const implicitDepProgram = testBlocks(
  block(assign('A', l(1)), assign('Unused', l(123))),
  block(l(1)),
  block(c('+', r('_'), r('B'))),
  block(assign('C', r('_')), assign('D', r('_'))),
  block(assign('E', r('C'))),
  block(assign('F', r('A')))
);

export const programContainingReassign = testBlocks(
  block(assign('A', l(1))),
  block(assign('A', l(2)))
);

export const programContainingError = testBlocks(
  block(
    assign('A', l(1)),
    assign('Error', c('+', r('A'), l('hi i was supposed to be a number'))),
    c('+', r('A'), l(1)),
    c('+', r('Error'), l(1))
  )
);

export const programContainingMatrix = testBlocks(
  block(
    setStatement('Locations', col('Lisbon', 'Faro')),
    r('Locations'),
    matrixAssign('CoffeePrice', [r('Locations')], l(1)),
    matrixAssign('CoffeePrice', [c('==', r('Locations'), l('Faro'))], l(2)),
    matrixRef('CoffeePrice', [r('Locations')])
  )
);

export const unparsedProgram: Program = [
  {
    id: 'block-AB',
    type: 'unparsed-block',
    source: 'A = 0\nB = A + 1',
  },
  {
    id: 'block-C',
    type: 'unparsed-block',
    source: 'C = B + 10',
  },
  {
    id: 'block-D',
    type: 'unparsed-block',
    source: 'D = C + 100',
  },
];

export const getUnparsed = (...blockSources: string[]): UnparsedBlock[] =>
  blockSources.map((source, index) => ({
    type: 'unparsed-block',
    id: `block-${index}`,
    source,
  }));

export const parse = (...sources: string[]) =>
  sources.map((source, i) => {
    const parsed = wrappedParse({
      id: `block-${i}`,
      source,
    }) as IdentifiedBlock;
    expect(parsed.block).toBeDefined();
    return parsed.block;
  });

export const simplifyInBlockResults = (results: InBlockResult[]) => {
  const simpleUpdates = [];
  for (const { blockId, statementIndex, type, value } of results) {
    const prefix = `${blockId}/${statementIndex} -> `;

    if (type.kind === 'type-error') {
      simpleUpdates.push(`${prefix}Type Error`);
    } else {
      const asString =
        value instanceof Fraction ? value.toString() : JSON.stringify(value);
      simpleUpdates.push(prefix + asString);
    }
  }
  return simpleUpdates;
};

export const simplifyComputeResponse = (
  res: ComputeResponse | ComputePanic
) => {
  if (res.type === 'compute-panic') return [`panic: ${res.message ?? ''}`];

  const simpleUpdates = [];

  for (const { blockId, isSyntaxError, results } of res.updates) {
    if (isSyntaxError) {
      simpleUpdates.push(`${blockId} -> Syntax Error`);
    } else {
      simpleUpdates.push(...simplifyInBlockResults(results));
    }
  }

  return simpleUpdates;
};

export const simplifyLocs = (ids: [string, number][]) =>
  ids.map((id) => id.join('/'));
