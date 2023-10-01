import { AnyElement, Document, MyValue } from '@decipad/editor-types';
import cloneDeep from 'lodash.clonedeep';
import { getCommands } from './getCommands';
import { findPath } from './findPath';
import set from 'lodash.set';
import { removePath } from './removePath';

export interface AddCommand {
  action: 'add';
  newBlock: AnyElement; // the block to add
}

export interface RemoveCommand {
  action: 'remove';
  blockId: string; // the id of the block to remove
}

export interface ChangeCommand {
  action: 'change';
  oldBlock: AnyElement; // the old version of the block
  newBlock: AnyElement; // the new version of the blocks
}

export type Command = AddCommand | RemoveCommand | ChangeCommand;

export const applyCommands = (
  doc: Document,
  commandsString: string
): Document => {
  const commands = getCommands(commandsString);
  const newDocument = cloneDeep(doc);
  for (const command of commands) {
    switch (command.action) {
      case 'remove': {
        const path = findPath(doc, command.blockId);
        if (path) {
          console.log('removing path', path);
          removePath(newDocument, path);
        } else {
          throw new Error(`No such block with id ${command.blockId}`);
        }
        break;
      }
      case 'change':
      case 'add': {
        const path = findPath(doc, command.newBlock.id);
        console.log('path:', path);
        if (path) {
          set(newDocument, path.join('.'), command.newBlock);
        } else {
          newDocument.children.push(command.newBlock as MyValue[number]);
        }
        break;
      }
    }
  }
  return newDocument;
};
