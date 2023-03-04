import {
  insertText,
  mergeNodes,
  splitNodes,
  removeNodes,
  insertNode,
  insertNodes,
  wrapNodes,
  unwrapNodes,
  deleteText,
  insertElements,
  setNodes,
  moveNodes,
  unsetNodes,
  liftNodes,
} from '@udecode/plate';
import stringify from 'json-stringify-safe';

const logsColor = `
  color: blue;
`;

const wrapOp =
  <T extends Array<any>, U>(name: string, op: (...args: T) => U) =>
  (module: string) => {
    return (...args: T) => {
      try {
        // eslint-disable-next-line no-console
        console.debug(`%c[${module}] ${name}`, logsColor, stringify(args));
      } catch (err) {
        console.error(err);
      }
      // eslint-disable-next-line prefer-spread
      return op(...args);
    };
  };

// export const createInsertText = () => insertText;
// export const createMergeNodes = () => mergeNodes;
// export const createSplitNodes = () => splitNodes;
// export const createRemoveNodes = () => removeNodes;
// export const createInsertNode = () => insertNode;
// export const createInsertNodes = () => insertNodes;
// export const createWrapNodes = () => wrapNodes;
// export const createUnwrapNodes = () => unwrapNodes;
// export const createDeleteText = () => deleteText;
// export const createInsertElements = () => insertElements;
// export const createSetNodes = () => setNodes;
// export const createUnsetNodes = () => unsetNodes;
// export const createMoveNodes = () => moveNodes;
// export const createLiftNodes = () => liftNodes;

export const createInsertText = wrapOp('insertText', insertText);
export const createMergeNodes = wrapOp('mergeNodes', mergeNodes);
export const createSplitNodes = wrapOp('splitNodes', splitNodes);
export const createRemoveNodes = wrapOp('removeNodes', removeNodes);
export const createInsertNode = wrapOp('insertNode', insertNode);
export const createInsertNodes = wrapOp('insertNodes', insertNodes);
export const createWrapNodes = wrapOp('wrapNodes', wrapNodes);
export const createUnwrapNodes = wrapOp('unwrapNodes', unwrapNodes);
export const createDeleteText = wrapOp('deleteText', deleteText);
export const createInsertElements = wrapOp('insertElements', insertElements);
export const createSetNodes = wrapOp('setNodes', setNodes);
export const createUnsetNodes = wrapOp('unsetNodes', unsetNodes);
export const createMoveNodes = wrapOp('moveNodes', moveNodes);
export const createLiftNodes = wrapOp('liftNodes', liftNodes);
