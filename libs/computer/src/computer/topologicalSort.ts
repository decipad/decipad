import { getDefined } from '@decipad/utils';
import { isAssignment } from 'libs/language/src/utils';
import { IdentifiedBlock, IdentifiedError } from '../types';
import { getIdentifierString } from '../utils';
import { dependencies } from './dependencies';
import { ParseRet } from './parse';

interface Node {
  entity: string | null;
  temporaryMark: boolean;
  permanentMark: boolean;
  edges?: Node[];
  value: IdentifiedBlock;
}

type EntityNodeMap = Map<string, Node>;

const badBlock = (block: ParseRet): boolean => {
  return block.type === 'identified-error';
};

const goodBlock = (block: ParseRet): boolean => {
  return block.type !== 'identified-error';
};

const blockEntity = (_block: IdentifiedBlock): string | null => {
  const { block } = _block;
  if (block.args.length !== 1) {
    throw new TypeError('Expected block arg length to be 1');
  }
  const statement = block.args[0];
  if (!isAssignment(statement)) {
    return null;
  }
  // we have a statement
  return getIdentifierString(statement.args[0]);
};

const blockToNode = (block: IdentifiedBlock): Node => {
  return {
    entity: blockEntity(block),
    temporaryMark: false,
    permanentMark: false,
    value: block,
  };
};

const drawEdges = (node: Node, allNodes: EntityNodeMap): void => {
  const deps = dependencies(node.value.block);
  node.edges = deps.map((dep) => allNodes.get(dep)).filter(Boolean) as Node[];
};

const identifiedErrorFromNode = (
  node: Node,
  message: string
): IdentifiedError => ({
  ...node.value,
  type: 'identified-error',
  error: {
    blockId: node.value.id,
    message,
  },
});

export const topologicalSort = (blocks: ParseRet[]): ParseRet[] => {
  const errored: IdentifiedError[] = blocks.filter(
    badBlock
  ) as IdentifiedError[];
  const sorted: IdentifiedBlock[] = [];

  const nodes = (blocks.filter(goodBlock) as IdentifiedBlock[]).map(
    blockToNode
  );

  const identifiersToNode: EntityNodeMap = nodes.reduce((map, node) => {
    if (node.entity !== null) {
      map.set(node.entity, node);
    }
    return map;
  }, new Map());

  const visit = (n: Node): void | Error => {
    if (n.permanentMark) {
      return;
    }
    if (n.temporaryMark) {
      // Circular dep
      const error = new TypeError('Circular dependency detected');
      const errorNode = identifiedErrorFromNode(n, error.message);
      if (errored.findIndex((e) => e.id !== n.value.id)) {
        errored.push(errorNode);
      }

      return error;
    }
    n.temporaryMark = true;

    for (const edge of getDefined(n.edges)) {
      const error = visit(edge);
      if (error) {
        if (errored.findIndex((e) => e.id !== edge.value.id)) {
          errored.push(identifiedErrorFromNode(n, error.message));
        }
        return error;
      }
    }

    n.temporaryMark = false;
    n.permanentMark = true;
    sorted.push(n.value);
  };

  for (const node of nodes) {
    drawEdges(node, identifiersToNode);
  }

  for (const node of nodes) {
    visit(node);
  }

  return [...sorted, ...errored];
};
