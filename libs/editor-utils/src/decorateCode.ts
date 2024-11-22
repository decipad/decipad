import type {
  ENodeEntry,
  PlateEditor,
  TElement,
  TNodeEntry,
  TRange,
  Value,
} from '@udecode/plate-common';
import { getNodeString, getPointAfter } from '@udecode/plate-common';
import type { Computer } from '@decipad/computer-interfaces';
import type {
  MyDecorate,
  ELEMENT_CODE_LINE,
  CodeLineV2Element,
  CodeLineElement,
  CodeLineV2ElementCode,
  TableColumnFormulaElement,
  MyValue,
  ELEMENT_PARAGRAPH,
  ParagraphElement,
} from '@decipad/editor-types';
import {
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  DECORATE_CODE_VARIABLE,
  ELEMENT_TABLE_COLUMN_FORMULA,
  DECORATE_AUTO_COMPLETE_MENU,
  ELEMENT_SMART_REF,
} from '@decipad/editor-types';
import type { BasePoint } from 'slate';
import { Path, Range } from 'slate';
import {
  parseBlock,
  parseBlockOrThrow,
  parseStatement,
  tokenize,
} from '@decipad/remote-computer';
import { isExprRef } from 'libs/computer/src/exprRefs';
import { getVariableRanges } from './getVariableRanges';
import type { RangeWithVariableInfo } from './getVariableRanges';
import { getSyntaxErrorRanges } from './getSyntaxErrorRanges';
import { isElementOfType } from './isElementOfType';
import { filterDecorate } from './filterDecorate';
import { getCodeLineSource } from './getCodeLineSource';
import { memoizeDecorateWithSelection } from './memoizeDecorate';
import { getAboveNodeSafe } from './getAboveNodeSafe';
import { getTypeErrorRanges } from './getTypeErrorRanges';
import { Block } from 'libs/language-interfaces/src/AST';

const isNotExpreRef = (range: RangeWithVariableInfo) =>
  !isExprRef(range.variableName);

interface SubNode {
  start: number;
  path: number[];
  length: number;
}

function findAstNodeTypeForToken(token: Token, astNode: Block) {
  const tokenStart = token.offset;
  const tokenEnd = token.offset + token.value.length - 1;

  function traverse(
    node: Block,
    parent: Block | null = null
  ): { node: Block | null; parent: Block | null } {
    const nodeStart = node.start?.char;
    const nodeEnd = node.end?.char;

    // Check if the token is within the current node's range
    if (tokenStart >= nodeStart && tokenEnd <= nodeEnd) {
      // If the node has children, check them recursively
      if (node.args && Array.isArray(node.args)) {
        for (const child of node.args) {
          const result = traverse(child, node);
          if (result.node) return result;
        }
      }
      // Return the current node and its parent
      return { node, parent };
    }
    // Return null if the token is not within the node's range
    return { node: null, parent: null };
  }

  return traverse(astNode);
}

const simpleRangeToSubNodeRange = (range: Range, subNodes: SubNode[]) => {
  const subNode = subNodes
    .slice()
    .reverse()
    .find((node: SubNode) => node.start <= range.anchor.offset);

  if (subNode) {
    /* eslint-disable-next-line no-param-reassign */
    range.anchor = {
      path: subNode.path,
      offset: range.anchor.offset - subNode.start,
    };
    /* eslint-disable-next-line no-param-reassign */
    range.focus = {
      path: subNode.path,
      offset: range.focus.offset - subNode.start + subNode.length,
    };
  }
  return range;
};

const subNodeCoords = (entry: TNodeEntry<TElement>): SubNode[] => {
  const [node, path] = entry;
  let offset = 0;
  return node.children.map((child, i) => {
    const sn = {
      start: offset,
      path: [...path, i],
      length: getNodeString(child).length,
    };
    offset += getNodeString(child).length;
    return sn;
  });
};

export interface AutocompleteDecorationProps {
  variableInfo: RangeWithVariableInfo;
  [DECORATE_AUTO_COMPLETE_MENU]: true;
}

export const decorateCode = <
  TV extends Value = MyValue,
  TE extends PlateEditor<TV> = PlateEditor<TV>
>(
  computer: Computer,
  elementType:
    | typeof ELEMENT_CODE_LINE
    | typeof ELEMENT_TABLE_COLUMN_FORMULA
    | typeof ELEMENT_CODE_LINE_V2_CODE
    | typeof ELEMENT_PARAGRAPH
): MyDecorate<object, TV, TE> =>
  filterDecorate<object, TV, TE>(
    memoizeDecorateWithSelection<object, TV, TE>((editor) => {
      const syntaxErrorDecorations = (
        [, path]: TNodeEntry,
        source: string
      ): TRange[] => {
        const { error } = parseStatement(source);
        return getSyntaxErrorRanges(path, error);
      };

      const typeErrorDecorations = ([
        element,
        path,
      ]: TNodeEntry<TElement>): TRange[] => {
        const { id } = element;
        const result = computer.getBlockIdResult(id as string);
        if (!result || !result.result) {
          return [];
        }
        const { type } = result.result;
        if (type.kind !== 'type-error') {
          return [];
        }
        return getTypeErrorRanges(path, type);
      };

      const variableDecorations = (
        variableRanges: RangeWithVariableInfo[]
      ): RangeWithVariableInfo[] => {
        return variableRanges
          .map((range) => ({
            ...range,
            [DECORATE_CODE_VARIABLE]: true,
          }))
          .filter(isNotExpreRef);
      };

      const autoCompleteMenuDecoration = (
        [, path]: TNodeEntry,
        variableRanges: RangeWithVariableInfo[]
      ): (Range & AutocompleteDecorationProps)[] => {
        const { selection } = editor;

        if (
          selection?.focus?.path &&
          Path.isCommon(path, selection.focus.path)
        ) {
          const variableInfo = getVariableUnderCursor(
            selection.focus,
            variableRanges
          );

          if (variableInfo != null) {
            const pointAfter = getPointAfter(editor, selection.focus, {
              distance: 1,
              unit: 'character',
            });

            if (!cursorInsideVariable(pointAfter, variableInfo)) {
              return [
                {
                  anchor: variableInfo.anchor,
                  focus: variableInfo.anchor,
                  variableInfo,
                  [DECORATE_AUTO_COMPLETE_MENU]: true,
                },
              ];
            }
          }
        }

        return [];
      };

      const decorate = (_entry: ENodeEntry<TV>): Range[] => {
        const [_node, path] = _entry;
        if (_node.type !== elementType) {
          return [];
        }
        const node = _node as
          | CodeLineElement
          | TableColumnFormulaElement
          | CodeLineV2ElementCode
          | ParagraphElement;
        const entry = _entry as ENodeEntry<TV>;

        const nodeId = getRootNodeId<TV, TE>(editor as TE, entry);
        const sourceString = getCodeLineSource(node);

        // Slate seems to have an issue with decorators on empty lines so we're skipping them.
        if (!sourceString.length) {
          return [];
        }

        const sourceStrings = node.children.map((c) =>
          isElementOfType(c, ELEMENT_SMART_REF) ? '' : getNodeString(c)
        );
        let firstDeclarationFound = false;
        const variableRanges: RangeWithVariableInfo[] = sourceStrings.flatMap(
          (source, i) => {
            const varPath = [...path, i];

            const varRanges = getVariableRanges(source, varPath, nodeId);
            const res = [];
            for (const vr of varRanges) {
              // if previously on this line there was a declaration,
              // following declarations are column declarations and should be ignored
              // THIS IS UGLY AND SHOULD BE DONE IN A BETTER WAY
              if (!firstDeclarationFound || !vr.isDeclaration) res.push(vr);
              if (vr.isDeclaration) {
                firstDeclarationFound = true;
              }
            }

            return res;
          }
        );

        const subNodes = subNodeCoords(entry as TNodeEntry<TElement>);

        const fullSourceStrings = node.children.map((c) =>
          isElementOfType(c, ELEMENT_SMART_REF)
            ? String(c.lastSeenVariableName ?? '')
            : getNodeString(c)
        );
        const fullSourceStringsOffsets = fullSourceStrings.reduce<number[]>(
          (acc, s, i) => [...acc, (acc[i] ?? 0) + s.length],
          []
        );
        console.log('fullSourceStringsOffsets :', fullSourceStringsOffsets);
        console.log('fullSourceStrings.join() :', fullSourceStrings.join(''));

        const fullSourceString = fullSourceStrings.join('');

        const tokens = tokenize(fullSourceString);

        let tokenWithAstNode: { node: Block | null; parent: Block | null }[] =
          [];

        try {
          const ast = parseBlockOrThrow(fullSourceString);
          console.log('ast :', ast);

          tokenWithAstNode = tokens.map((token) =>
            findAstNodeTypeForToken(token, ast)
          );
        } catch (e) {
          console.log('error', e);
        }

        console.log('tokenWithAstNode :', tokenWithAstNode);

        const getTokens = () => {
          return tokenWithAstNode
            .map((astNodeAndParent, i) => {
              if (!astNodeAndParent) return;
              const { node: astNode, parent } = astNodeAndParent;

              if (!astNode) {
                return null;
              }

              const pathIndex = fullSourceStringsOffsets.findIndex(
                (offset) => astNode.end!.char <= offset
              );

              const range: BaseRange = {
                anchor: {
                  path: [...path, pathIndex],
                  offset: fullSourceStrings[pathIndex - 1],
                },
                focus: {
                  path: [...path, pathIndex],
                  offset: fullSourceString.indexOf('avg') + 3,
                },
                token: true,
                // tokenName: ,
              };
              return range;
            })
            .filter(Boolean);

          return [];
        };

        const decorations: TRange[] = [
          ...syntaxErrorDecorations(entry, sourceString).map((range) =>
            simpleRangeToSubNodeRange(range, subNodes)
          ),
          ...typeErrorDecorations(entry as TNodeEntry<TElement>),
          // ...variableDecorations(variableRanges),
          ...autoCompleteMenuDecoration(
            entry as TNodeEntry<TElement>,
            variableRanges
          ),
          ...getTokens(),
        ];

        return decorations;
      };

      return decorate;
    }),
    ([node]) => node.type === elementType
  );

/** Get the node representing "this" element. To be fed into the Computer and avoid recursive references. */
export const getRootNodeId = <
  TV extends Value = MyValue,
  TE extends PlateEditor<TV> = PlateEditor<TV>
>(
  editor: TE,
  [node, path]: ENodeEntry<TV>
) => {
  if (node.type === ELEMENT_TABLE_COLUMN_FORMULA) {
    return node.columnId;
  }

  if (node.type === ELEMENT_CODE_LINE_V2_CODE) {
    const codeLine = getAboveNodeSafe<CodeLineV2Element>(editor, {
      at: path,
      match: (n) => isElementOfType(n, ELEMENT_CODE_LINE_V2),
    });
    if (codeLine) {
      return codeLine[0].id;
    }
  }

  return node.id;
};

function getVariableUnderCursor(
  cursor: BasePoint,
  variableRanges: RangeWithVariableInfo[]
) {
  return variableRanges.find((varRange) => {
    return !varRange.isDeclaration && Range.includes(varRange, cursor);
  });
}

function cursorInsideVariable(
  pointAfter: BasePoint | undefined,
  varName: Range
) {
  return pointAfter != null && Range.includes(varName, pointAfter);
}
