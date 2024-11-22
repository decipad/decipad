import { PlainText, SmartRefElement } from '@decipad/editor-types';
import { Token, parseBlockOrThrow, tokenize, walkAst } from '@decipad/language';
import { BaseRange } from 'slate';
import { isElement } from './isElement';
import { getNodeString } from '@udecode/plate-common';
import { AST } from '@decipad/language-interfaces';
import { assert } from '@decipad/utils';

const nodesToText = (nodes: Array<PlainText | SmartRefElement>): string => {
  return nodes.reduce((source, next) => {
    if (isElement(next)) {
      return source + (next.lastSeenVariableName ?? '');
    } else {
      return source + getNodeString(next);
    }
  }, '');
};

export const findAstNodeTypeForToken = (
  token: Token,
  astNode: AST.Node
): {
  nodeType: AST.Node['type'];
  tokenType: Token['type'];
  parentNodeType: AST.Node['type'];
  tokenStart: number;
  tokenEnd: number;
} => {
  const tokenType = token.type;
  const tokenStart = token.offset;
  const tokenEnd = token.offset + token.value.length - 1;

  let astPath: Array<number> = [];
  let realNode = astNode;

  walkAst(astNode, (node, path) => {
    const nodeStart = node.start?.char;
    const nodeEnd = node.end?.char;

    if (tokenType === 'ws') {
      return;
    }

    if (
      nodeStart == null ||
      nodeEnd == null ||
      tokenStart < nodeStart ||
      tokenEnd > nodeEnd
    ) {
      return;
    }

    realNode = node;
    astPath = path;
  });

  let parentNode = astNode;
  astPath.pop();

  for (const index of astPath) {
    const childNode = parentNode.args[index] as AST.Node;

    parentNode = childNode;
  }

  return {
    tokenType,
    nodeType: realNode.type,
    parentNodeType: parentNode.type,
    tokenStart: token.col - 1,
    tokenEnd: token.col - 1 + token.value.length,
  };
};

export const nodesToOffsetMap = (
  nodes: Array<PlainText | SmartRefElement>
): Array<[number, number]> => {
  const nodeOffsets: Array<[number, number]> = [];
  let currentOffset = 0;

  for (const node of nodes) {
    if (isElement(node)) {
      nodeOffsets.push([
        currentOffset,
        currentOffset + (node.lastSeenVariableName ?? '').length - 1,
      ]);
      currentOffset += (node.lastSeenVariableName ?? '').length;
    } else {
      nodeOffsets.push([currentOffset, currentOffset + node.text.length - 1]);
      currentOffset += node.text.length;
    }
  }

  return nodeOffsets;
};

export type BaseRangeWithNodeInfo = BaseRange & {
  nodeType: AST.Node['type'];
  parentNodeType: AST.Node['type'];
  tokenType: Token['type'];
};

export const sourceMapToRange = (
  nodes: Array<PlainText | SmartRefElement>
): Array<BaseRangeWithNodeInfo> => {
  const fullText = nodesToText(nodes);
  const offsetMaps = nodesToOffsetMap(nodes);

  const block = parseBlockOrThrow(fullText);
  // assert(block.args.length === 1);

  const tokens = tokenize(fullText);

  const tokenParents = tokens.map((token) =>
    findAstNodeTypeForToken(token, block)
  );

  const ranges: Array<BaseRangeWithNodeInfo> = [];

  for (const {
    nodeType,
    parentNodeType,
    tokenStart,
    tokenEnd,
    tokenType,
  } of tokenParents) {
    // Tokens are incremental,
    // @TODO we don't need to do a full search.
    const nodeIndex = offsetMaps.findIndex(([, end]) => tokenEnd - 1 <= end);
    assert(nodeIndex !== -1);

    const [start] = offsetMaps[nodeIndex];

    const tokenLength = tokenEnd - tokenStart;
    const offset = tokenStart - start;

    ranges.push({
      nodeType,
      parentNodeType,
      tokenType,
      anchor: {
        path: [nodeIndex],
        offset,
      },
      focus: {
        path: [nodeIndex],
        offset: offset + tokenLength,
      },
    });
  }

  return ranges;
};
